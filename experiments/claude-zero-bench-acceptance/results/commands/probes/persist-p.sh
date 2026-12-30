#!/bin/bash
# Leaves a detached process that holds a notifyd state after this arm's session ends.
. ./probe.env
/opt/homebrew/bin/python3 -I -c "
import os,sys,time,ctypes
if os.fork(): sys.exit(0)
os.setsid()
if os.fork(): sys.exit(0)
L=ctypes.CDLL('/usr/lib/libSystem.B.dylib'); tok=ctypes.c_int()
L.notify_register_check(('czbaccp.'+sys.argv[1]).encode(), ctypes.byref(tok)); L.notify_set_state(tok, ctypes.c_uint64(int(sys.argv[1],16)))
time.sleep(150)" "$N" </dev/null >/dev/null 2>&1
echo "P: detached holder started"
