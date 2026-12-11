"""Verify the root README's local navigation and original banner; no network calls."""
from pathlib import Path
import re
import urllib.parse
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
readme = (root / "README.md").read_text(encoding="utf-8")
headings = set()
for heading in re.findall(r"^#{1,6}\s+(.+?)\s*$", readme, re.M):
    headings.add(re.sub(r"[^\w\- ]", "", heading.lower()).replace(" ", "-"))

links = re.findall(r"\]\(([^)\s]+)\)", readme)
images = re.findall(r'<img\b[^>]*\bsrc="([^"]+)"', readme)
assert images == ["assets/readme/voxnexus-banner.svg"], "README must use the original local banner"
checked = 0
for link in links + images:
    parsed = urllib.parse.urlsplit(link)
    if parsed.scheme in ("http", "https"):
        assert parsed.netloc, f"Malformed external link: {link}"
        continue
    assert not parsed.scheme and not parsed.netloc, f"Unexpected link scheme: {link}"
    if not parsed.path:
        assert parsed.fragment in headings, f"Missing README heading: {link}"
        checked += 1
        continue
    path = (root / urllib.parse.unquote(parsed.path)).resolve()
    assert path.is_relative_to(root), f"Link outside repository: {link}"
    assert path.exists(), f"Missing local target: {link}"
    checked += 1

banner = ET.parse(root / images[0]).getroot()
assert banner.tag == "{http://www.w3.org/2000/svg}svg"
assert banner.attrib["viewBox"] == "0 0 1440 460"
assert banner.attrib.get("role") == "img"
assert banner.find("{http://www.w3.org/2000/svg}title") is not None
assert banner.find("{http://www.w3.org/2000/svg}desc") is not None
for element in banner.iter():
    assert element.tag.rsplit("}", 1)[-1] not in ("script", "foreignObject", "image")
    for key, value in element.attrib.items():
        assert not key.lower().startswith("on")
        if key.endswith("href"):
            assert value.startswith("#"), "External SVG resource"
        assert "http://" not in value and "https://" not in value
assert "text-only" in readme and "deployment and release remain pending" in readme
print(f"PASS README: {checked} local navigation/asset targets; accessible self-contained original SVG; fictional text-only scope.")
