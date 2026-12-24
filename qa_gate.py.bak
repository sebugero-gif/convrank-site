import argparse
import functools
import http.server
import json
import os
import re
import socketserver
import sys
import threading
from pathlib import Path

EXCLUDE_DIRS = {"shared", "functions", "node_modules", ".git", ".venv", "__pycache__"}
BANNED_STRINGS = [
    "unlock code",
    "gumroad",
    "lemonsqueezy",
    "buymeacoffee",
    "ko-fi",
    "wa.me/",
    ".cr-btn-beer",
    ".cr-btn-premium",
]


def find_html_files(root: Path):
    html_files = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in EXCLUDE_DIRS and not d.startswith(".")]
        for fname in sorted(filenames):
            if fname.lower().endswith(".html"):
                html_files.append(Path(dirpath) / fname)
    return html_files


def check_search_index(root: Path):
    idx_path = root / "shared" / "search-index.json"
    if not idx_path.exists():
        return ["WARN: /shared/search-index.json not found (search bar will return empty results)."]
    try:
        data = json.loads(idx_path.read_text(encoding="utf-8"))
        items = data if isinstance(data, list) else data.get("items", [])
        if not isinstance(items, list):
            return ["FAIL: /shared/search-index.json must be a JSON array or { items: [...] }."]
        return []
    except Exception as exc:
        return [f"FAIL: /shared/search-index.json invalid JSON: {exc}"]


def static_audit(root: Path, html_files):
    issues = {}
    for fpath in html_files:
        rel = fpath.relative_to(root).as_posix()
        text = fpath.read_text(encoding="utf-8", errors="replace")
        lower = text.lower()
        file_issues = []

        if 'id="site-header"' not in text and "id='site-header'" not in text:
            file_issues.append("Missing #site-header mount")
        if 'id="site-footer"' not in text and "id='site-footer'" not in text:
            file_issues.append("Missing #site-footer mount")
        if "/shared/layout.css" not in text:
            file_issues.append("Missing /shared/layout.css reference")
        if "/shared/layout-loader.js" not in text:
            file_issues.append("Missing /shared/layout-loader.js reference")

        canon_match = re.search(
            r'<link[^>]+rel=["\']canonical["\'][^>]+href=["\']([^"\']+)["\']',
            text,
            re.IGNORECASE,
        )
        if canon_match:
            href = canon_match.group(1).strip()
            if href.lower().endswith(".html"):
                file_issues.append(f"Canonical URL ends with .html: {href}")

        for banned in BANNED_STRINGS:
            if banned in lower:
                file_issues.append(f"Banned legacy string found: '{banned}'")

        header_match = re.search(r"<header\b[^>]*>.*?</header>", text, re.IGNORECASE | re.DOTALL)
        if header_match:
            hdr_lower = header_match.group(0).lower()
            if "paypal" in hdr_lower or "wise.com" in hdr_lower:
                file_issues.append("PayPal/Wise link found inside <header>")

        if file_issues:
            issues[rel] = file_issues
    return issues


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server(root: Path):
    handler = functools.partial(QuietHandler, directory=str(root))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def playwright_audit(root: Path, html_files):
    from playwright.sync_api import sync_playwright

    httpd, port = start_server(root)
    pw_issues = {}
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            context = browser.new_context(viewport={"width": 390, "height": 844})
            for fpath in html_files:
                rel = fpath.relative_to(root).as_posix()
                url = f"http://127.0.0.1:{port}/{rel}"
                page = context.new_page()
                console_errors = []
                failed_assets = []

                page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
                page.on("pageerror", lambda err: console_errors.append(str(err)))
                page.on(
                    "response",
                    lambda res: failed_assets.append(f"{res.status} {res.url}")
                    if res.status >= 400 and "/shared/" in res.url
                    else None,
                )

                file_issues = []
                try:
                    page.goto(url, wait_until="networkidle", timeout=15000)
                    page.wait_for_timeout(300)

                    header_len = page.eval_on_selector("#site-header", "el => el.innerHTML.trim().length") if page.query_selector("#site-header") else 0
                    footer_len = page.eval_on_selector("#site-footer", "el => el.innerHTML.trim().length") if page.query_selector("#site-footer") else 0
                    if header_len == 0:
                        file_issues.append("Playwright: #site-header rendered empty")
                    if footer_len == 0:
                        file_issues.append("Playwright: #site-footer rendered empty")

                    overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth")
                    if overflow:
                        dims = page.evaluate("({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
                        file_issues.append(f"390x844 horizontal overflow: scrollWidth={dims['sw']} > innerWidth={dims['iw']}")

                    if failed_assets:
                        file_issues.append("Failed /shared/ assets: " + "; ".join(failed_assets[:3]))
                    if console_errors:
                        file_issues.append("Console/Page errors: " + "; ".join(console_errors[:3]))
                except Exception as exc:
                    file_issues.append(f"Playwright navigation error: {exc}")
                finally:
                    page.close()

                if file_issues:
                    pw_issues[rel] = file_issues
            browser.close()
    finally:
        httpd.shutdown()
    return pw_issues


def main():
    parser = argparse.ArgumentParser(description="ConvRank Pre-Deploy Static & Playwright QA Gate")
    parser.add_argument("--dir", default=".", help="Root directory of static site")
    parser.add_argument("--playwright", action="store_true", help="Run headless Chromium 390x844 checks")
    args = parser.parse_args()

    root = Path(args.dir).resolve()
    html_files = find_html_files(root)
    print(f"[QA GATE] Scanning {len(html_files)} HTML file(s) in {root}")

    has_failures = False
    for msg in check_search_index(root):
        print(f"  {msg}")
        if msg.startswith("FAIL"):
            has_failures = True

    static_issues = static_audit(root, html_files)
    if static_issues:
        has_failures = True
        print(f"\n[STATIC FAILURES: {len(static_issues)} file(s)]")
        for rel, errs in static_issues.items():
            for e in errs:
                print(f"  - {rel}: {e}")
    else:
        print("[STATIC CHECKS] PASS (0 issues)")

    if args.playwright:
        print("\n[PLAYWRIGHT 390x844 CHECKS] Running headless Chromium...")
        pw_issues = playwright_audit(root, html_files)
        if pw_issues:
            has_failures = True
            print(f"[PLAYWRIGHT FAILURES: {len(pw_issues)} file(s)]")
            for rel, errs in pw_issues.items():
                for e in errs:
                    print(f"  - {rel}: {e}")
        else:
            print("[PLAYWRIGHT 390x844 CHECKS] PASS (0 issues)")

    sys.exit(1 if has_failures else 0)


if __name__ == "__main__":
    main()