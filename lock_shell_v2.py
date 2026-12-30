import hashlib, json, sys
from pathlib import Path

root = Path(__file__).resolve().parent
lock_file = root / "shell-v2.lock.json"
if not lock_file.exists():
    print("FAIL: shell-v2.lock.json missing")
    sys.exit(1)

expected = json.loads(lock_file.read_text(encoding="utf-8-sig"))
failed = False
for rel, want in expected.items():
    p = root / rel
    if not p.exists():
        print(f"FAIL: missing protected file {rel}")
        failed = True
        continue
    got = hashlib.sha256(p.read_bytes()).hexdigest().lower()
    if got != want:
        print(f"FAIL: {rel} modified! expected={want[:12]} got={got[:12]}")
        failed = True

if failed:
    print("If this change was intentional, regenerate shell-v2.lock.json and commit both.")
    sys.exit(1)

print("PASS: universal shell-v2 header/footer match lock.")