import json
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8765/convrank-gsc-regex-audit-studio.html"


def run_qa() -> int:
    errs = []
    with sync_playwright() as p:
        try:
            b = p.chromium.launch(headless=True, timeout=15000)
        except Exception:
            b = p.chromium.launch(headless=True, channel="msedge", timeout=15000)

        page = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
        page.set_default_timeout(15000)
        page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errs.append(str(e)))

        page.goto(URL, wait_until="domcontentloaded")
        page.get_by_role("button", name="Load Sample Data").click()
        page.wait_for_timeout(900)

        print("LIVE:", page.locator("#scan-live").inner_text().strip())

        segs = page.locator("#dist-bar .dist-seg")
        min_h = min((segs.nth(i).bounding_box() or {"height": 0})["height"] for i in range(segs.count()))
        print("MIN_SEG_H:", min_h)

        sd = page.locator("#dist-bar .dist-seg[data-seg='Striking Dist']")
        sd.click()
        page.wait_for_timeout(150)
        print("PRESSED:", sd.get_attribute("aria-pressed"), "CHIP:", page.locator("#active-filter-slot .active-chip").count())

        bad = [
            s for s in ["#kpi-score", "#kpi-clicks", "#kpi-impr", "#kpi-pos", "#window-counter"]
            if "tabular-nums" not in page.locator(s).evaluate("el => getComputedStyle(el).fontVariantNumeric")
        ]
        print("BAD_TABULAR:", bad)
        print("GHOST_BEFORE:", page.locator("#gauge-ghost").evaluate("el => getComputedStyle(el).display"))

        prior = {"rows": [{"q": "how to write gsc regex filter", "c": 300, "i": 10000, "ctr": 3.0, "p": 8.0}]}
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as t:
            json.dump(prior, t)
            tp = t.name
        page.locator("#file-input").set_input_files(tp)
        page.wait_for_timeout(900)
        print("GHOST_AFTER:", page.locator("#gauge-ghost").evaluate("el => getComputedStyle(el).display"), page.locator("#gauge-ghost").get_attribute("stroke-dasharray"))
        Path(tp).unlink(missing_ok=True)

        page.emulate_media(media="print")
        page.wait_for_timeout(150)
        print("PRINT_COLORS:", page.locator("body").evaluate("el => getComputedStyle(el).backgroundColor"), page.locator("body").evaluate("el => getComputedStyle(el).color"))
        print("ERRORS:", errs)
        b.close()
    return 0


if __name__ == "__main__":
    sys.exit(run_qa())