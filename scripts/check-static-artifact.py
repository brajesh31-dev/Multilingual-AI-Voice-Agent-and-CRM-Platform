"""Validate only the staged static distribution, including required notice files."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import re

root=Path(__file__).resolve().parents[1]
dist=root/"client/dist"
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.policy=""
        self.assets=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        assert not any(k.startswith("on") for k in a), "Inline event handlers are not permitted"
        if tag=="meta" and a.get("http-equiv","").lower()=="content-security-policy":
            self.policy=a.get("content","")
        if tag=="script":
            assert a.get("src") and a.get("type")=="module", "Unexpected executable script"
            self.assets.append(a["src"])
        if tag=="link" and a.get("rel") in ("stylesheet","icon","modulepreload"):
            self.assets.append(a["href"])
        assert tag not in ("iframe","object","embed","audio","video","form"), "Unexpected active element"
page=Page()
page.feed((dist/"index.html").read_text(encoding="utf-8"))
for rule in ["connect-src 'none'","media-src 'none'","object-src 'none'","worker-src 'none'","script-src 'self'","form-action 'none'"]:
    assert rule in page.policy, "Missing policy: "+rule
for link in page.assets:
    u=urlsplit(link)
    assert not u.scheme and not u.netloc, "External asset reference"
    relative=u.path.lstrip("/")
    base="Multilingual-AI-Voice-Agent-and-CRM-Platform/"
    if relative.startswith(base): relative=relative[len(base):]
    p=(dist/relative).resolve()
    assert p.is_relative_to(dist.resolve()) and p.is_file(), "Missing static asset: "+link
allowed={"index.html","favicon.svg","LICENSE.txt","SOURCE-NOTICE.txt","THIRD-PARTY-NOTICES.txt"}
files=[]
for p in dist.rglob("*"):
    assert not p.is_symlink(), "Unexpected symbolic link"
    if not p.is_file(): continue
    relative=p.relative_to(dist).as_posix()
    assert relative in allowed or re.fullmatch(r"assets/[A-Za-z0-9_.-]+\.(js|css)",relative), "Unexpected distribution file: "+relative
    files.append(relative)
for name in allowed: assert (dist/name).is_file(), "Missing distribution file: "+name
assert (dist/"LICENSE.txt").read_bytes()==(root/"LICENSE").read_bytes()
assert (dist/"SOURCE-NOTICE.txt").read_bytes()==(root/"SOURCE-NOTICE.md").read_bytes()
notices=(dist/"THIRD-PARTY-NOTICES.txt").read_text(encoding="utf-8")
for name in ("react@","react-dom@","vite@","framer-motion@","lucide-react@"):
    assert name in notices, "Missing bundled notice: "+name
assert "Permission is hereby granted" in notices
print(f"PASS static artifact: {len(files)} allowlisted files, local assets, connection/media denial policy, installed third-party texts and original project notices.")
