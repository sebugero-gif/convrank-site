import contextlib, functools, http.server, json, socketserver, sys, tempfile, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args): pass

@contextlib.contextmanager
def serve_directory(directory: Path):
    handler = functools.partial(QuietHandler, directory=str(directory))
    with socketserver.TCPServer(("127.0.0.1", 0), handler) as httpd:
        port = httpd.server_address[1]
        t = threading.Thread(target=httpd.serve_forever, daemon=True)
        t.start()
        try: yield f"http://127.0.0.1:{port}"
        finally: httpd.shutdown()

def run_qa(html_path: Path, out_dir: Path) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    report = {"file": str(html_path), "checks": [], "console_errors": [], "page_errors": [], "passed": True}
    def record(name, ok, detail=""):
        report["checks"].append({"name": name, "ok": ok, "detail": detail})
        if not ok: report["passed"] = False

    with tempfile.TemporaryDirectory() as tmp_str:
        tmp_dir = Path(tmp_str)
        staged_html = tmp_dir / "convrank-gsc-regex-audit-studio.html"
        staged_html.write_text(html_path.read_text(encoding="utf-8"), encoding="utf-8")
        baseline = tmp_dir / "baseline.json"
        baseline.write_text(json.dumps({"version":"3.5.0","rows":[{"query":"how to use regex in google search console","clicks":300,"impressions":8000,"ctr":3.75,"position":12.4}]}), encoding="utf-8")

        with serve_directory(tmp_dir) as base_url:
            with sync_playwright() as p:
                browser = p.chromium.launch(headless=True)
                context = browser.new_context(accept_downloads=True, viewport={"width":1440,"height":900})
                page = context.new_page()
                page.on("console", lambda m: report["console_errors"].append(m.text) if m.type == "error" else None)
                page.on("pageerror", lambda e: report["page_errors"].append(str(e)))
                page.goto(f"{base_url}/{staged_html.name}", wait_until="domcontentloaded", timeout=20000)
                page.wait_for_selector("#audit-tbody tr")
                record("desktop_no_overflow_1440", not page.evaluate("document.documentElement.scrollWidth > window.innerWidth"))
                page.fill("#regex-input", "(?<=foo)bar")
                page.wait_for_timeout(250)
                record("re2_linter_flags_lookbehind", "Lookahead/lookbehind" in page.locator("#lint-notes").inner_text())
                page.fill("#regex-input", ".*")
                page.wait_for_timeout(250)
                page.fill("#tsv-paste", "gsc pasted query test\t520\t9500\t5.47\t5.1\n")
                page.click("#btn-parse-paste")
                page.wait_for_timeout(900)
                record("tsv_paste_merged", "gsc pasted query test" in page.locator("#audit-tbody").inner_text())
                page.locator("#base-input").set_input_files(str(baseline))
                page.wait_for_timeout(400)
                record("rescan_diff_delta_updated", page.locator("#kpi-diff").inner_text() != "No Baseline")
                page.locator('[data-view="virtual"]').click()
                page.wait_for_selector("#virtual-wrap.active")
                record("virtual_view_renders_rows", page.locator("#v-spacer .v-row").count() > 0)
                page.locator('[data-tab="report"]').click()
                page.wait_for_selector("#report-box.active")
                record("executive_report_formatted", "Executive Audit Summary" in page.locator("#report-box").inner_text())
                for exp_key, ext in [("csv",".csv"),("json",".json"),("xlsx",".xls")]:
                    page.click("#btn-export-toggle")
                    with page.expect_download(timeout=10000) as dl_info:
                        page.locator(f'[data-exp="{exp_key}"]').click()
                    dl = dl_info.value
                    p_out = out_dir / dl.suggested_filename
                    dl.save_as(str(p_out))
                    record(f"export_{exp_key}", dl.suggested_filename.endswith(ext) and p_out.stat().st_size > 20, dl.suggested_filename)
                page.set_viewport_size({"width":390,"height":844})
                page.wait_for_timeout(200)
                record("mobile_no_overflow_390", not page.evaluate("document.documentElement.scrollWidth > window.innerWidth"))
                browser.close()

    report["console_error_count"] = len(report["console_errors"])
    report["page_error_count"] = len(report["page_errors"])
    if report["console_errors"] or report["page_errors"]: report["passed"] = False
    (out_dir / f"qa_report_{int(time.time())}.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report

if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("convrank-gsc-regex-audit-studio.html")
    rep = run_qa(target, Path("qa_artifacts"))
    for c in rep["checks"]: print(f'[{"PASS" if c["ok"] else "FAIL"}] {c["name"]}: {c["detail"]}')
    print(f'Console errors: {rep["console_error_count"]} | Page errors: {rep["page_error_count"]}')
    sys.exit(0 if rep["passed"] else 1)
