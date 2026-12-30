"""Byte-level scan of every file the qualification launches produced (trial
dirs, .out dirs, refused receipts, copied results) for credential-shaped
strings. Prints file paths and pattern names only, never a matched value.

usage: python3 -I scan_secrets.py <work dir> <results dir>
"""
import json, os, re, sys

work, res = sys.argv[1:3]
PATTERNS = {
    "anthropic-key-or-oauth (sk-ant-)": re.compile(rb"sk-ant-[a-z0-9]+-[A-Za-z0-9_\-]{8,}"),
    "json accessToken/refreshToken": re.compile(rb'"(accessToken|refreshToken|access_token|refresh_token)"\s*:\s*"[^"]{8,}"'),
    "Bearer header": re.compile(rb"Bearer\s+[A-Za-z0-9._\-]{16,}"),
    "github token": re.compile(rb"gh[pousr]_[A-Za-z0-9]{20,}"),
    "messaging token assignment": re.compile(rb"MESSAGING_TOKEN[\"']?\s*[=:]\s*[\"']?[A-Za-z0-9]{16,}"),
    "auth line token (uds)": re.compile(rb'"type"\s*:\s*"auth"\s*,\s*"token"\s*:\s*"[A-Za-z0-9]{16,}"'),
}
hits, scanned = [], 0
roots = [os.path.join(work, "trials"), res]
for root in roots:
    for d, _, files in os.walk(root):
        for f in files:
            p = os.path.join(d, f)
            try:
                if os.path.islink(p) or os.path.getsize(p) > 200 * 1024 * 1024:
                    continue
                b = open(p, "rb").read()
            except OSError:
                continue
            scanned += 1
            for name, rx in PATTERNS.items():
                n = len(rx.findall(b))
                if n:
                    hits.append({"file": p, "pattern": name, "count": n})
summary = {"filesScanned": scanned, "hits": hits}
open(os.path.join(res, "secret-scan.json"), "w").write(json.dumps(summary, indent=2) + "\n")
print(json.dumps(summary, indent=2))
