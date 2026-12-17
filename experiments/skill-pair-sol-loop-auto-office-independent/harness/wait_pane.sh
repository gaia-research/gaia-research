#!/bin/bash
# wait until pane $1 is not 'working' for 2 consecutive checks, then print its tail
P=$1; c=0; sleep 20
while [ $c -lt 2 ]; do s=$(herdr pane list | python3 -c "
import sys,json; d=json.load(sys.stdin)
print([p.get('agent_status') for p in d['result']['panes'] if p['pane_id']=='$P'][0])"); [ "$s" != working ] && c=$((c+1)) || c=0; sleep 10; done
herdr pane read $P | tail -${2:-40}
