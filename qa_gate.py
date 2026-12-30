
def check_top_shell(repo_root):
    import re
    from pathlib import Path
    apps_dir = Path(repo_root) / "apps"
    if not apps_dir.is_dir():
        return []
    failures = []
    for p in sorted(apps_dir.glob("*.html")):
        html = p.read_text(encoding="utf-8", errors="replace")
        rel = p.relative_to(repo_root).as_posix()
        hdr = re.search(r'<header[^>]*\bid=["\']app-header["\'][^>]*>(.*?)</header>', html, re.S | re.I)
        if not hdr:
            failures.append(f"{rel}: missing #app-header")
            continue
        h = hdr.group(1)
        if "theme-select" not in h: failures.append(f"{rel}: missing #theme-select")
        if "cr-share-btn" not in h: failures.append(f"{rel}: missing #cr-share-btn")
        for m in ("analyzer", "split", "sheet"):
            if not re.search(rf'data-mode=["\']{m}["\']', h):
                failures.append(f"{rel}: missing [data-mode='{m}']")
        intro = re.search(r'<section[^>]*class=["\'][^"\']*\bintro-row\b[^"\']*["\'][^>]*>(.*?)</section>', html, re.S | re.I)
        if not intro:
            failures.append(f"{rel}: missing .intro-row")
            continue
        for aid in ("about-app-accordion", "quickstart-accordion"):
            if aid not in intro.group(1):
                failures.append(f"{rel}: missing #{aid}")
    return failures
