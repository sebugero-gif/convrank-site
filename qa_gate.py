#!/usr/bin/env python3
"""Pre-Deploy Static & Playwright QA Gate for ConvRank (qa_gate.py)."""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path
from typing import Any

EXCLUDED_DIRS = {"shared", "functions", "node_modules", ".git", ".wrangler", "__pycache__"}

BANNED_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("unlock code", re.compile(r"\bunlock[\s_-]*code\b", re.IGNORECASE)),
    ("retired MoR", re.compile(r"\b(lemon[\s_-]*squeezy|gumroad|fastspring)\b", re.IGNORECASE)),
    ("wa.me/ link", re.compile(r"wa\.me/", re.IGNORECASE)),
]


def discover_html_files(root_dir: Path) -> list[Path]:
    html_files: list[Path] = []
    for dirpath, dirnames, filenames in os.walk(root_dir):
        dirnames[:] = [d for d in dirnames if d not in EXCLUDED_DIRS and not d.startswith(".")]
        for fname in sorted(filenames):
            if fname.lower().endswith(".html"):
                html_files.append(Path(dirpath) / fname)
    return html_files


def audit_static_html(file_path: Path, root_dir: Path) -> list[dict[str, str]]:
    rel = str(file_path.relative_to(root_dir))
    issues: list[dict[str, str]] = []
    try:
        content = file_path.read_text(encoding="utf-8", errors="replace")
    except OSError as exc:
        return [{"file": rel, "severity": "P0", "check": "read", "detail": str(exc)}]

    if 'id="site-header"' not in content or "id='site-header'" in content and False:
        pass
    if not re.search(r'<div[^>]+id=["\']site-header["\']', content):
        issues.append({"file": rel, "severity": "P0", "check": "shell_mount", "detail": "Missing <div id=\"site-header\"></div>"})
    if not re.search(r'<div[^>]+id=["\']site-footer["\']', content):
        issues.append({"file": rel, "severity": "P0", "check": "shell_mount", "detail": "Missing <div id=\"site-footer\"></div>"})

    for canon_match in re.finditer(
        r'<link[^>]+rel=["\']canonical["\'][^>]*href=["\']([^"\']+)["\']',
        content,
        re.IGNORECASE,
    ):
        href = canon_match.group(1).strip()
        if re.search(r"\.html($|[?#])", href, re.IGNORECASE):
            issues.append({
                "file": rel,
                "severity": "P0",
                "check": "canonical_html",
                "detail": f"Canonical URL contains .html: {href}",
            })

    for label, pat in BANNED_PATTERNS:
        if pat.search(content):
            issues.append({
                "file": rel,
                "severity": "P0",
                "check": "banned_string",
                "detail": f"Found banned string ({label})",
            })

    header_blocks = re.findall(r"<header\b[^>]*>([\s\S]*?)</header>", content, re.IGNORECASE)
    for h_idx, h_html in enumerate(header_blocks, start=1):
        if re.search(r"(paypal\.com|wise\.com)", h_html, re.IGNORECASE):
            issues.append({
                "file": rel,
                "severity": "P0",
                "check": "header_payment_link",
                "detail": f"PayPal/Wise reference found inside <header> #{h_idx}",
            })

    return issues


def audit_search_index(root_dir: Path) -> list[dict[str, str]]:
    issues: list[dict[str, str]] = []
    idx_path = root_dir / "shared" / "search-index.json"
    if not idx_path.exists():
        return [{"file": "shared/search-index.json", "severity": "P0", "check": "search_index", "detail": "Missing shared/search-index.json"}]
    try:
        data = json.loads(idx_path.read_text(encoding="utf-8"))
    except Exception as exc:
        return [{"file": "shared/search-index.json", "severity": "P0", "check": "search_index", "detail": f"Invalid JSON: {exc}"}]

    items = data.get("items") if isinstance(data, dict) else (data if isinstance(data, list) else None)
    if not isinstance(items, list):
        issues.append({"file": "shared/search-index.json", "severity": "P0", "check": "search_index", "detail": "Expected list under 'items' or root array"})
    return issues


def run_playwright_checks(html_files: list[Path], root_dir: Path) -> list[dict[str, str]]:
    issues: list[dict[str, str]] = []
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return [{
            "file": "playwright",
            "severity": "P1",
            "check": "playwright_import",
            "detail": "Playwright not installed; run `pip install playwright && playwright install chromium`",
        }]

    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 390, "height": 844})
        page = context.new_page()

        for file_path in html_files:
            rel = str(file_path.relative_to(root_dir))
            console_errors: list[str] = []
            page_errors: list[str] = []
            failed_assets: list[str] = []

            page.remove_listener("console", lambda *_: None)
            page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
            page.on("pageerror", lambda err: page_errors.append(str(err)))
            page.on("response", lambda res: failed_assets.append(f"{res.status} {res.url}") if res.status >= 400 and not res.url.startswith("http://127.0.0.1") else None)

            try:
                page.goto(file_path.resolve().as_uri(), wait_until="domcontentloaded", timeout=15000)
                page.wait_for_timeout(150)

                overflow = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth")
                if overflow:
                    dims = page.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })")
                    issues.append({
                        "file": rel,
                        "severity": "P0",
                        "check": "mobile_overflow_390x844",
                        "detail": f"Horizontal overflow at 390x844: scrollWidth={dims['sw']} > innerWidth={dims['iw']}",
                    })

                for ce in console_errors:
                    issues.append({"file": rel, "severity": "P1", "check": "console_error", "detail": ce})
                for pe in page_errors:
                    issues.append({"file": rel, "severity": "P0", "check": "pageerror", "detail": pe})
                for fa in failed_assets:
                    issues.append({"file": rel, "severity": "P1", "check": "asset_4xx_5xx", "detail": fa})

                # Share button native Web Share + clipboard fallback check
                share_btn = page.locator("[data-cr-share], #cr-share-btn").first
                if share_btn.count() > 0:
                    page.add_init_script("""
                        window.__crShareCalls = [];
                        Object.defineProperty(navigator, 'share', {
                          configurable: true,
                          value: async (opts) => { window.__crShareCalls.push(opts); return undefined; }
                        });
                    """)
                    page.goto(file_path.resolve().as_uri(), wait_until="domcontentloaded", timeout=15000)
                    page.locator("[data-cr-share], #cr-share-btn").first.click()
                    share_calls = page.evaluate("() => (window.__crShareCalls || []).length")
                    if share_calls < 1:
                        issues.append({
                            "file": rel,
                            "severity": "P1",
                            "check": "share_native_api",
                            "detail": "Clicking Share did not invoke stubbed navigator.share",
                        })
                    if page.locator(".share-dropdown").count() > 0:
                        issues.append({
                            "file": rel,
                            "severity": "P1",
                            "check": "share_no_dropdown",
                            "detail": "Custom .share-dropdown element present in DOM",
                        })
            except Exception as exc:
                issues.append({"file": rel, "severity": "P1", "check": "playwright_nav", "detail": str(exc)})

        browser.close()

    return issues


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="ConvRank pre-deploy static & Playwright QA gate.")
    parser.add_argument("--dir", default=".", help="Repository root directory to scan (default: .)")
    parser.add_argument("--playwright", action="store_true", help="Run headless Chromium 390x844 & Share checks")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    root_dir = Path(args.dir).resolve()
    if not root_dir.exists() or not root_dir.is_dir():
        print(f"Directory not found: {root_dir}", file=sys.stderr)
        return 1

    html_files = discover_html_files(root_dir)
    all_issues: list[dict[str, str]] = []
    all_issues.extend(audit_search_index(root_dir))
    for hf in html_files:
        all_issues.extend(audit_static_html(hf, root_dir))

    if args.playwright and html_files:
        all_issues.extend(run_playwright_checks(html_files, root_dir))

    p0_count = sum(1 for i in all_issues if i["severity"] == "P0")
    p1_count = sum(1 for i in all_issues if i["severity"] == "P1")

    print(f"Scanned {len(html_files)} HTML file(s) in {root_dir} | P0 blockers: {p0_count} | P1 warnings: {p1_count}")
    for item in all_issues:
        print(f"[{item['severity']}] {item['file']} ({item['check']}): {item['detail']}")

    if p0_count > 0:
        return 1
    print("QA GATE: PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())