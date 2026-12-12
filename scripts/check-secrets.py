"""Detect high-confidence credential signatures without printing matched text."""
from pathlib import Path
import re
import subprocess
root=Path(__file__).resolve().parents[1]
patterns = [
    re.compile(rb"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----"),
    re.compile(rb"\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b"),
    re.compile(rb"\bgithub_pat_[A-Za-z0-9_]{60,}\b"),
    re.compile(rb"\bAIza[A-Za-z0-9_-]{35}\b"),
    re.compile(rb"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b"),
    re.compile(rb"\b(?:gsk_|sk_live_|sk-proj-)[A-Za-z0-9_-]{24,}\b"),
    re.compile(rb"mongodb(?:\+srv)?://[^\s/:]+:[^\s/@]+@", re.I),
]
files = subprocess.check_output(["git","ls-files","-z"], cwd=root).split(b"\0")
violations=[]
count=0
for raw in files:
    if not raw: continue
    path=root/raw.decode()
    if not path.is_file() or path.name=="check-secrets.py": continue
    data=path.read_bytes()
    if b"\0" in data: continue
    count+=1
    if any(p.search(data) for p in patterns):
        violations.append(str(path.relative_to(root)))
if violations:
    raise SystemExit("Review possible credentials in: "+", ".join(violations))
print(f"PASS high-confidence tracked-source credential scan: {count} text files. Scope is current tree, not history or native secret-scanning certification.")
