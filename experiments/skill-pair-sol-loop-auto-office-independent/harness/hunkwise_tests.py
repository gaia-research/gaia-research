#!/usr/bin/env python3
"""For a held-back test file: apply upstream test hunks one at a time, keeping a hunk only if the
file's failure count does not rise (so the visible suite is as close to upstream as the partial fix allows).
usage: hunkwise_tests.py <repo> <upstream> <sha> <testfile> <python>"""
import sys,subprocess,re,tempfile,os
repo,up,sha,tf,py=sys.argv[1:6]
def fails():
    o=subprocess.run([py,'-m','pytest',tf,'-q','-p','no:cacheprovider'],cwd=repo,capture_output=True,text=True).stdout
    return len(re.findall(r'^(?:FAILED|ERROR|SUBFAILED)',o,re.M))
d=subprocess.run(['git','diff',sha+'^',sha,'--',tf],cwd=up,capture_output=True,text=True).stdout
head,*hunks=re.split(r'(?m)^(?=@@ )',d)
kept=0; cur=fails()
for h in reversed(hunks):   # bottom-up so earlier line numbers stay valid
    p=tempfile.NamedTemporaryFile('w',suffix='.patch',delete=False); p.write(head+h); p.close()
    if subprocess.run(['patch','-p1','-s','--no-backup-if-mismatch','-i',p.name],cwd=repo,capture_output=True).returncode!=0:
        subprocess.run(['git','checkout','--',tf],cwd=repo) if False else None; continue
    n=fails()
    if n<=cur and n==0 or n<cur: cur=n; kept+=1
    else: subprocess.run(['patch','-R','-p1','-s','--no-backup-if-mismatch','-i',p.name],cwd=repo,capture_output=True)
print(f"{tf}: kept {kept}/{len(hunks)} upstream test hunks; failures now {cur}")
