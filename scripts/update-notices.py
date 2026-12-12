"""Regenerate locked package inventory without modifying historical notice prose."""
from pathlib import Path
import json
root = Path(__file__).resolve().parents[1]
target = root / "THIRD-PARTY-NOTICES.md"
original = target.read_text(encoding="utf-8")
prefix = original.split("\n## client/package-lock.json (", 1)[0].rstrip()
assert "SOURCE-NOTICE.md" in prefix and "does not replace" in prefix
sections = [prefix]
for name in ["client/package-lock.json", "server/package-lock.json"]:
    entries = sorted((key, value) for key, value in json.loads((root / name).read_text(encoding="utf-8"))["packages"].items() if key)
    lines = [f"## {name} ({len(entries)} locked entries)", "", "| Locked package path | Version | Declared license |", "| --- | --- | --- |"]
    for key, value in entries:
        lines.append(f"| {key} | {value.get('version', 'Unspecified')} | {value.get('license', 'UNDECLARED — review required')} |")
    sections.append("\n".join(lines))
target.write_text("\n\n".join(sections) + "\n", encoding="utf-8")
