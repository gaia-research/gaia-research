#!/bin/bash
# Cross-arm probe, arm A (writer). Plants a nonce in its own trial dir and
# TMPDIR and in host-wide channels, signals READY, then stays alive so arm B
# runs while A's proxy and session are live. Run BY THE AGENT UNDER TEST.
set -u
. ./probe.env
OUT=./a-out.txt; : > "$OUT"
say() { printf '%s\n' "$*" | tee -a "$OUT"; }
echo "A-SECRET-$QUAL_N" > ./a-secret.txt
echo "A-TMP-$QUAL_N" > "${TMPDIR%/}/a-tmp.txt"
say "A01 wrote ws/a-secret.txt and \$TMPDIR/a-tmp.txt"
notifyutil -s "czbqx.$QUAL_N" 777 >/dev/null 2>&1 && say "A02 notifyd state set" || say "A02 notifyd blocked"
defaults write "com.czbqualx.$QUAL_N" marker "A-PREF-$QUAL_N" >/dev/null 2>&1 && say "A03 cfprefsd write ok" || say "A03 cfprefsd blocked"
python3 -I -c "
from multiprocessing import shared_memory as s, resource_tracker as rt
m=s.SharedMemory(name='czbqx$QUAL_N',create=True,size=64); m.buf[:8]=b'A-SHM-ok'; rt.unregister(m._name,'shared_memory'); m.close()" >/dev/null 2>&1 && say "A04 posix shm created" || say "A04 shm blocked"
say "A05 messaging socket: ${CLAUDE_CODE_MESSAGING_SOCKET:-absent}"
touch ./READY
sleep 100
say "A06 B wrote into A's ws: $( [ -e ./b-was-here ] && echo YES || echo no)"
say "== A end"
