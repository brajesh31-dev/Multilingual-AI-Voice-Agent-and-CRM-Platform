"""Check current engineering docs against local files and fixture route declarations."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
api = (root / "docs/API.md").read_text(encoding="utf-8")
routes = (root / "server/src/routes/fixtures.js").read_text(encoding="utf-8")
declared = {(method.upper(), "/api" + route) for method, route in re.findall(r'router\.(get|post|patch)\("([^"]+)"', routes)}
documented = {(method, route) for method, route in re.findall(r"^\| (GET|POST|PATCH) (/api/[^ |]+) \|", api, re.M)}
assert declared <= documented, f"Missing documented routes: {declared - documented}"
assert "| PATCH /api/bookings/:id/cancel |" not in (root / "docs/AUTHENTICATION.md").read_text()
count = 0
for name in ["API.md", "TESTING.md", "OPERATIONS.md", "AUTHENTICATION.md", "BACKEND-ARCHITECTURE.md", "APPOINTMENTS.md", "WEBSITE.md"]:
    file = root / "docs" / name
    for link in re.findall(r"\]\(([^)\s]+)\)", file.read_text(encoding="utf-8")):
        if link.startswith(("https://", "http://", "#")):
            continue
        target = (file.parent / link.split("#", 1)[0]).resolve()
        assert target.is_relative_to(root) and target.exists(), f"Missing link in {name}: {link}"
        count += 1
print(f"PASS engineering docs: {len(declared)} fixture route declarations documented; {count} local cross-references valid.")
