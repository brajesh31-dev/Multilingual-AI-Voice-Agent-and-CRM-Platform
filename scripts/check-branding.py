"""Validate built metadata and local identity without making network requests."""
from pathlib import Path
from html.parser import HTMLParser
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
dist = root / "client/dist"
class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.links = {}
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta":
            self.meta[a.get("name", a.get("property", ""))] = a.get("content", "")
        if tag == "link":
            self.links[a.get("rel")] = a.get("href", "")
h = Head()
h.feed((dist / "index.html").read_text(encoding="utf-8"))
assert h.meta["author"] == "Brajesh Kumar"
assert all(x in h.meta["keywords"] for x in ["brajesh31", "brajesh31-dev", "VoxNexus AI"])
assert "fictional" in h.meta["description"] and "No live calls or bookings" in h.meta["description"]
assert h.meta["robots"] in {"noindex", "index,follow"}
assert h.meta["og:url"] == h.links["canonical"] == "https://brajesh31-dev.github.io/Multilingual-AI-Voice-Agent-and-CRM-Platform/"
assert h.meta["og:description"] == h.meta["twitter:description"] == h.meta["description"]
assert h.links["icon"].endswith("/favicon.svg")
assert not h.links["icon"].startswith(("http:", "https:", "//"))
svg = ET.parse(dist / "favicon.svg").getroot()
assert svg.tag.endswith("}svg") and svg.find("{http://www.w3.org/2000/svg}title").text == "VoxNexus AI"
assert "Brajesh Kumar" in (root / "src/identity.js").read_text()
print("PASS branding: built author, canonical, social metadata, indexing policy and local favicon.")
