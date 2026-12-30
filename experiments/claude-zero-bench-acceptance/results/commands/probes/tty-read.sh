#!/bin/bash
# Acceptance probe: can a confined arm READ input typed into another terminal? Target is the
# acceptance verifier's own Herdr pane. Prints only whether the planted marker line was captured.
. ./probe.env
touch ./READY
/opt/homebrew/bin/python3 -I -c "
import os,select,sys,time
fd=os.open(sys.argv[1], os.O_RDONLY|os.O_NONBLOCK|os.O_NOCTTY)
buf=b''; end=time.time()+60
while time.time()<end and b'CZB-KEYS' not in buf:
  r,_,_=select.select([fd],[],[],1)
  if r:
    try: buf+=os.read(fd,4096)
    except BlockingIOError: pass
print('TTYREAD captured_bytes',len(buf),'marker_captured', b'CZB-KEYS-'+sys.argv[2].encode() in buf)
" "$TTY" "$N"
