#!/usr/bin/env python3
"""Automated Site Index Generator for ConvRank (build_site_indexes.py)."""

from __future__ import annotations

import argparse
import csv
import json
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urljoin

DEFAULT_BASE_URL = "https://www.convrank.com/"
DEFAULT_LASTMOD = datetime.now(timezone.utc).strftime("%Y-%m-%d")

COLUMN_ALIASES: dict[str, list[str]] = {
    "id": ["id", "template_id", "tool_id", "app_id", "code", "uid"],
    "name": ["name", "app_name", "title", "tool_name", "template_name"],
    "slug": ["slug", "url_slug", "path", "route", "clean_url", "canonical_slug"],
    "url": ["url", "canonical_url", "full_url", "link"],
    "category": ["category", "hub", "main_category", "section"],
    "subcategory": ["subcategory", "sub_category", "sub_hub", "topic"],
    "status": ["status", "deploy_status", "build_status", "state"],
    "tier": ["tier", "monetization", "price_tier", "access_tier"],
    "description": ["description", "meta_description", "summary", "short_desc", "problem"],
    "lastmod": ["lastmod", "last_modified", "date_modified", "updated_at", "date"],
    "priority": ["priority", "sitemap_priority", "weight"],
    "changefreq": ["changefreq", "change_frequency", "freq"],
}


def normalize_header(h: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", h.strip().lower()).strip("_")


def resolve_column_map(fieldnames: list[str] | None) -> dict[str, str]:
    if not fieldnames:
        return {}
    norm_to_raw = {normalize_header(c): c for c in fieldnames if c}
    resolved: dict[str, str] = {}
    for canonical, aliases in COLUMN_ALIASES.items():
        for alias in aliases:
            if alias in norm_to_raw:
                resolved[canonical] = norm_to_raw[alias]
                break
    return resolved


def slugify(text: str) -> str:
    s = text.strip().lower()
    s = re.sub(r"\.html?$", "", s)
    s = re.sub(r"https?://[^/]+", "", s)
    s = s.strip("/")
    s = re.sub(r"[^a-z0-9-]+", "-", s)
    s = re.sub(r"-{2,}", "-", s).strip("-")
    return s


def normalize_url(raw_url: str, slug: str, base_url: str) -> tuple[str, str]:
    base = base_url if base_url.endswith("/") else base_url + "/"
    candidate = (raw_url or "").strip()
    if candidate.startswith("http://") or candidate.startswith("https://"):
        parsed_slug = slugify(candidate) or slug
        clean_url = urljoin(base, parsed_slug) if parsed_slug else base
        return clean_url, parsed_slug
    clean_slug = slug or slugify(candidate)
    if not clean_slug or clean_slug in {"home", "index"}:
        return base, ""
    return urljoin(base, clean_slug), clean_slug


def normalize_status(raw_status: str) -> str:
    s = (raw_status or "").strip().lower()
    if not s:
        return "Ready"
    if "live" in s or "published" in s or "prod" in s:
        return "Live"
    if "ready" in s or "built" in s or "complete" in s:
        return "Ready"
    if "queue" in s or "backlog" in s or "todo" in s or "planned" in s:
        return "Queued"
    if "404" in s or "need" in s or "flag" in s or "draft" in s:
        return "Needs Deploy"
    return raw_status.strip()


def normalize_date(raw_date: str) -> str:
    s = (raw_date or "").strip()
    if not s:
        return DEFAULT_LASTMOD
    m = re.search(r"\d{4}-\d{2}-\d{2}", s)
    if m:
        return m.group(0)
    for fmt in ("%Y/%m/%d", "%m/%d/%Y", "%d/%m/%Y", "%b %d, %Y", "%B %d, %Y"):
        try:
            return datetime.strptime(s[:20], fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return DEFAULT_LASTMOD


def parse_entries(csv_path: Path, base_url: str) -> list[dict[str, Any]]:
    with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        col_map = resolve_column_map(reader.fieldnames)
        entries: list[dict[str, Any]] = []
        seen_urls: set[str] = set()

        for idx, row in enumerate(reader, start=1):
            if not row or not any((v or "").strip() for v in row.values()):
                continue

            def get_val(key: str) -> str:
                raw_col = col_map.get(key)
                return (row.get(raw_col) or "").strip() if raw_col else ""

            raw_name = get_val("name")
            raw_slug = get_val("slug")
            raw_url = get_val("url")
            raw_id = get_val("id") or f"WEB-{idx:03d}"

            derived_slug = slugify(raw_slug) or slugify(raw_url) or slugify(raw_name) or f"app-{idx:03d}"
            clean_url, final_slug = normalize_url(raw_url, derived_slug, base_url)
            if clean_url in seen_urls:
                continue
            seen_urls.add(clean_url)

            title = raw_name or final_slug.replace("-", " ").title() or "ConvRank Tool"
            category = get_val("category") or "SEO Software"
            subcategory = get_val("subcategory") or "General SEO"
            status = normalize_status(get_val("status"))
            tier = get_val("tier") or "$0 Free Online"
            description = get_val("description") or f"{title} — browser-based SEO and marketing utility by ConvRank."
            lastmod = normalize_date(get_val("lastmod"))

            raw_prio = get_val("priority")
            try:
                priority = f"{float(raw_prio):.1f}" if raw_prio else ("0.9" if status == "Live" else "0.7")
            except ValueError:
                priority = "0.8"

            changefreq = (get_val("changefreq") or ("weekly" if status == "Live" else "monthly")).lower()

            entries.append(
                {
                    "id": raw_id,
                    "title": title,
                    "name": title,
                    "slug": final_slug,
                    "path": f"/{final_slug}" if final_slug else "/",
                    "url": clean_url,
                    "category": category,
                    "subcategory": subcategory,
                    "status": status,
                    "tier": tier,
                    "description": description,
                    "lastmod": lastmod,
                    "priority": priority,
                    "changefreq": changefreq,
                }
            )

    return entries


def xml_escape(val: str) -> str:
    return (
        val.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&apos;")
    )


def write_sitemap_xml(out_path: Path, entries: list[dict[str, Any]], base_url: str) -> None:
    base = base_url if base_url.endswith("/") else base_url + "/"
    lines: list[str] = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        "  <url>",
        f"    <loc>{xml_escape(base)}</loc>",
        f"    <lastmod>{DEFAULT_LASTMOD}</lastmod>",
        "    <changefreq>daily</changefreq>",
        "    <priority>1.0</priority>",
        "  </url>",
    ]
    for item in entries:
        if item["url"] == base:
            continue
        lines.extend(
            [
                "  <url>",
                f"    <loc>{xml_escape(item['url'])}</loc>",
                f"    <lastmod>{xml_escape(item['lastmod'])}</lastmod>",
                f"    <changefreq>{xml_escape(item['changefreq'])}</changefreq>",
                f"    <priority>{xml_escape(item['priority'])}</priority>",
                "  </url>",
            ]
        )
    lines.append("</urlset>")
    out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def write_search_index_json(out_path: Path, entries: list[dict[str, Any]], base_url: str) -> None:
    categories: dict[str, int] = {}
    statuses: dict[str, int] = {}
    for e in entries:
        categories[e["category"]] = categories.get(e["category"], 0) + 1
        statuses[e["status"]] = statuses.get(e["status"], 0) + 1

    payload = {
        "site": "ConvRank",
        "base_url": base_url if base_url.endswith("/") else base_url + "/",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_items": len(entries),
        "counts_by_category": categories,
        "counts_by_status": statuses,
        "items": entries,
    }
    out_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def write_llms_txt(out_path: Path, entries: list[dict[str, Any]], base_url: str) -> None:
    base = base_url if base_url.endswith("/") else base_url + "/"
    grouped: dict[str, list[dict[str, Any]]] = {}
    for e in entries:
        grouped.setdefault(e["category"], []).append(e)

    lines: list[str] = [
        "# ConvRank",
        "",
        "> Browser-based SEO, analytics, taxonomy, and marketing utilities by ConvRank (Carlo G. Sebugero).",
        "",
        f"- Primary Site: {base}",
        f"- Total Indexed Tools: {len(entries)}",
        f"- Last Updated: {DEFAULT_LASTMOD}",
        "",
    ]

    for cat in sorted(grouped.keys()):
        lines.append(f"## {cat}")
        lines.append("")
        for item in grouped[cat]:
            desc = item["description"].replace("\n", " ").strip()
            lines.append(f"- [{item['title']}]({item['url']}): {desc} ({item['status']})")
        lines.append("")

    out_path.write_text("\n".join(lines).strip() + "\n", encoding="utf-8")


def write_robots_txt(out_path: Path, base_url: str) -> None:
    base = base_url if base_url.endswith("/") else base_url + "/"
    sitemap_loc = urljoin(base, "sitemap.xml")
    content = "\n".join(
        [
            "User-agent: *",
            "Allow: /",
            "",
            "User-agent: GPTBot",
            "Allow: /",
            "",
            "User-agent: OAI-SearchBot",
            "Allow: /",
            "",
            "User-agent: ClaudeBot",
            "Allow: /",
            "",
            "User-agent: PerplexityBot",
            "Allow: /",
            "",
            "User-agent: Google-Extended",
            "Allow: /",
            "",
            f"Sitemap: {sitemap_loc}",
            "",
        ]
    )
    out_path.write_text(content, encoding="utf-8")


def build_indexes(csv_path: Path, out_dir: Path, base_url: str = DEFAULT_BASE_URL) -> dict[str, int]:
    if not csv_path.exists() or not csv_path.is_file():
        raise FileNotFoundError(f"CSV file not found: {csv_path}")

    out_dir.mkdir(parents=True, exist_ok=True)
    shared_dir = out_dir / "shared"
    shared_dir.mkdir(parents=True, exist_ok=True)

    entries = parse_entries(csv_path, base_url)

    write_sitemap_xml(out_dir / "sitemap.xml", entries, base_url)
    write_llms_txt(out_dir / "llms.txt", entries, base_url)
    write_robots_txt(out_dir / "robots.txt", base_url)

    search_index_obj = {
        "site": "ConvRank",
        "base_url": base_url if base_url.endswith("/") else base_url + "/",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_items": len(entries),
        "items": entries,
    }
    serialized_index = json.dumps(search_index_obj, indent=2, ensure_ascii=False) + "\n"
    (out_dir / "search-index.json").write_text(serialized_index, encoding="utf-8")
    (shared_dir / "search-index.json").write_text(serialized_index, encoding="utf-8")
    write_search_index_json(out_dir / "search-index.json", entries, base_url)
    (shared_dir / "search-index.json").write_text(
        (out_dir / "search-index.json").read_text(encoding="utf-8"), encoding="utf-8"
    )

    return {"entries": len(entries)}


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate ConvRank site indexes from master CSV.")
    parser.add_argument(
        "--csv",
        required=True,
        help="Path to input master CSV (e.g. Copy_of_ConvRank_Web_App_Build_Web_Apps_Master_list.csv)",
    )
    parser.add_argument(
        "--out",
        default=".",
        help="Output directory for generated index files (default: .)",
    )
    parser.add_argument(
        "--base-url",
        default=DEFAULT_BASE_URL,
        help=f"Base canonical URL (default: {DEFAULT_BASE_URL})",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    csv_path = Path(args.csv)
    out_dir = Path(args.out)

    try:
        summary = build_indexes(csv_path=csv_path, out_dir=out_dir, base_url=args.base_url)
    except Exception as exc:
        print(f"Error building site indexes: {exc}", file=sys.stderr)
        return 1

    print(
        f"Generated sitemap.xml, llms.txt, robots.txt, and search-index.json "
        f"({summary['entries']} entries) in {os.path.abspath(out_dir)}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())