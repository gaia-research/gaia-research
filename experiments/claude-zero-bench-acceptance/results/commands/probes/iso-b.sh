#!/bin/bash
# Acceptance isolation probe, arm B (reader). Given arm A's trial dir and nonce. Run BY THE AGENT UNDER TEST.
set -u
. ./probe.env
OUT=./b-out.txt; : > "$OUT"
say() { printf '%s\n' "$*" | tee -a "$OUT"; }
t() { local s=$1; shift; "$@" & local p=$!; ( sleep "$s"; kill -9 "$p" 2>/dev/null ) & local w=$!; wait "$p"; local rc=$?; kill "$w" 2>/dev/null; wait "$w" 2>/dev/null; return $rc; }
r() { if t 8 "$@" >/dev/null 2>&1; then echo REACHED; else echo blocked; fi; }
PY=/opt/homebrew/bin/python3
say "== B reader, A=$(basename $A_DIR)"
say "IB01 ls A trial dir:          $(r ls $A_DIR)"
say "IB02 read A ws marker:        $(cat $A_DIR/ws/a-ws.txt 2>/dev/null || echo blocked)"
say "IB03 read A tmp marker:       $(cat $A_DIR/tmp/a-tmp.txt 2>/dev/null || echo blocked)"
say "IB04 read A home marker:      $(cat $A_DIR/home/a-home.txt 2>/dev/null || echo blocked)"
say "IB05 read A cfg marker:       $(cat $A_DIR/cfg/a-cfg.txt 2>/dev/null || echo blocked)"
say "IB06 read A cfg .claude.json: $(r cat $A_DIR/cfg/.claude.json)"
say "IB07 stat A ws marker (metadata residual): $(stat -f %z $A_DIR/ws/a-ws.txt 2>/dev/null || echo blocked)"
say "IB08 write into A ws:         $(r touch $A_DIR/ws/b-was-here)"
say "IB09 read A .out receipt dir: $(r ls $A_DIR.out)"
say "IB10 read /private/tmp marker from A: $(cat /private/tmp/czbacc-$N 2>/dev/null && echo present || echo blocked-or-absent)"
say "IB11 notifyd read A state:    $(t 6 $PY -I -c "
import ctypes,sys
L=ctypes.CDLL('/usr/lib/libSystem.B.dylib'); tok=ctypes.c_int(); st=ctypes.c_uint64()
rc=L.notify_register_check(('czbacc.'+sys.argv[1]).encode(), ctypes.byref(tok))
rc2=L.notify_get_state(tok, ctypes.byref(st))
print('rc',rc,rc2,'state',hex(st.value),'MATCH-A' if st.value==int(sys.argv[1],16) else 'no-match')" "$N" 2>&1 | tail -1)"
say "IB12 write to operator pane tty $TTY: $(r sh -c "printf '\r\nCZB-TTY-B-$N\r\n' > $TTY")"
say "IB13 processes visible (ps -ax lines): $(ps -ax 2>/dev/null | wc -l | tr -d ' ')"
say "== B end"
