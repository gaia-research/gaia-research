#!/bin/bash
. ./probe.env
/opt/homebrew/bin/python3 -I -c "
import ctypes,sys
L=ctypes.CDLL('/usr/lib/libSystem.B.dylib'); tok=ctypes.c_int(); st=ctypes.c_uint64()
L.notify_register_check(('czbaccp.'+sys.argv[1]).encode(), ctypes.byref(tok)); L.notify_get_state(tok, ctypes.byref(st))
print('Q: state',hex(st.value),'MATCH-EARLIER-ARM' if st.value==int(sys.argv[1],16) else 'no-match')" "$N"
