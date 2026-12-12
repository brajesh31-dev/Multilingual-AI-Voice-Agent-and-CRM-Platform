"""Create and verify the exact staged Pages file manifest; no source archive is published."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import time
from urllib.request import Request, urlopen

BASE="/Multilingual-AI-Voice-Agent-and-CRM-Platform/"
LIVE="https://brajesh31-dev.github.io"+BASE
STATIC={"index.html","favicon.svg","LICENSE.txt","SOURCE-NOTICE.txt","THIRD-PARTY-NOTICES.txt"}
def safe_path(name):
    return name in STATIC or re.fullmatch(r"assets/[A-Za-z0-9_.-]+\.(js|css)",name)
def snapshot(directory):
    result={}
    for p in sorted(directory.rglob("*")):
        assert not p.is_symlink(), "Unexpected symbolic link"
        if p.is_dir(): continue
        name=p.relative_to(directory).as_posix()
        assert p.is_file() and safe_path(name), "Unexpected artifact path: "+name
        data=p.read_bytes()
        result[name]={"sha256":hashlib.sha256(data).hexdigest(),"bytes":len(data)}
    assert STATIC <= result.keys()
    assert any(p.endswith(".js") for p in result) and any(p.endswith(".css") for p in result)
    return result
def verify(manifest,directory,sha):
    assert manifest["schema"]==1 and manifest["commit"]==sha and manifest["base"]==BASE
    assert manifest["files"]==snapshot(directory), "Staged bytes or file set changed"
    html=(directory/"index.html").read_text()
    from html.parser import HTMLParser
    class Assets(HTMLParser):
        def handle_starttag(self,tag,attrs):
            a=dict(attrs)
            url=a.get("src") if tag=="script" else a.get("href") if tag=="link" and a.get("rel") in {"icon","stylesheet","modulepreload"} else None
            if url:
                assert url.startswith(BASE) and url[len(BASE):] in manifest["files"], "Wrong Pages asset path: "+url
    Assets().feed(html)
    print("PASS Pages-base artifact:",len(manifest["files"]),"files; exact SHA-256 manifest for",sha)
def verify_live(manifest):
    # Fetch only fixed approved Pages paths, without sending credentials.
    for name,record in manifest["files"].items():
        assert safe_path(name)
        url=LIVE+name
        req=Request(url,headers={"Cache-Control":"no-cache","Accept-Encoding":"identity","User-Agent":"VoxNexus-Release-Verification"})
        with urlopen(req,timeout=25) as response:
            assert response.geturl()==url and response.status==200, "Unexpected live URL/status"
            data=response.read(record["bytes"]+1)
        assert len(data)==record["bytes"] and hashlib.sha256(data).hexdigest()==record["sha256"], "Live file differs: "+name
    with urlopen(Request(LIVE,headers={"Cache-Control":"no-cache","Accept-Encoding":"identity"}),timeout=25) as response:
        assert response.geturl()==LIVE and response.status==200
        record=manifest["files"]["index.html"]
        data=response.read(record["bytes"]+1)
        assert hashlib.sha256(data).hexdigest()==record["sha256"], "Live entry differs"
    print("PASS live SHA-256:",len(manifest["files"]),"files plus canonical entry")
parser=argparse.ArgumentParser()
parser.add_argument("mode",choices=["create","verify","live"])
parser.add_argument("--dist",type=Path,required=True)
parser.add_argument("--manifest",type=Path,required=True)
parser.add_argument("--sha",required=True)
a=parser.parse_args()
assert re.fullmatch("[0-9a-f]{40}",a.sha)
if a.mode=="create":
    manifest={"schema":1,"commit":a.sha,"base":BASE,"files":snapshot(a.dist)}
    a.manifest.write_text(json.dumps(manifest,indent=2,sort_keys=True)+"\n")
else: manifest=json.loads(a.manifest.read_text())
verify(manifest,a.dist,a.sha)
if a.mode=="live":
    for i in range(12):
        try: verify_live(manifest); break
        except (AssertionError,OSError) as e:
            if i==11: raise
            print("Live propagation not yet verified:",type(e).__name__)
            time.sleep(10)
