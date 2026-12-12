"""Check project support files and dependency inventory against current locks."""
from pathlib import Path
import json
import re

root = Path(__file__).resolve().parents[1]
required = [
    "CONTRIBUTING.md", "CODE_OF_CONDUCT.md", "SECURITY.md", "CHANGELOG.md",
    "THIRD-PARTY-NOTICES.md", "docs/RELEASE-CHECKLIST.md", "docs/MAINTENANCE.md",
    ".github/ISSUE_TEMPLATE/bug_report.md", ".github/ISSUE_TEMPLATE/feature_request.md",
    ".github/pull_request_template.md", "SOURCE-NOTICE.md", "LICENSE",
]
for name in required:
    path = root / name
    assert path.is_file() and path.stat().st_size > 50, f"Missing support file: {name}"
    for link in re.findall(r"\]\(([^)\s]+)\)", path.read_text(encoding="utf-8")):
        if link.startswith(("https://", "http://", "#")):
            continue
        target = (path.parent / link.split("#", 1)[0]).resolve()
        assert target.is_relative_to(root) and target.exists(), f"Invalid link: {name}: {link}"
notice = (root / "THIRD-PARTY-NOTICES.md").read_text(encoding="utf-8")
count = 0
for name in ["client/package-lock.json", "server/package-lock.json"]:
    section = notice.split("## " + name + " (", 1)[1].split("\n## ", 1)[0]
    expected = {
        (key, value.get("version", "Unspecified"), value.get("license", "UNDECLARED — review required"))
        for key, value in json.loads((root / name).read_text())["packages"].items() if key
    }
    actual = {
        tuple(match) for match in re.findall(r"^\| (node_modules/[^|]+) \| ([^|]+) \| ([^|]+) \|$", section, re.M)
    }
    assert expected == actual, f"Notice inventory drift for {name}"
    assert all(x[2] != "UNDECLARED — review required" for x in expected), "Unknown declared dependency terms"
    count += len(expected)
assert "Copyright (c) 2026 Brajesh Kumar" in (root / "LICENSE").read_text()
assert "TrueCode AI" in (root / "SOURCE-NOTICE.md").read_text()
print(f"PASS support files: {len(required)} required files; {count} locked entries inventoried; provenance and project MIT notice retained.")
