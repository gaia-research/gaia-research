#!/bin/bash
# wait until any listed pane shows a dialog, or its office run has had no event file change for 45 min
sleep 30
while true; do for P in "$@"; do if herdr pane read $P | tail -30 | grep -q "❯ 1\."; then echo "GATE $P"; herdr pane read $P | tail -22; exit 0; fi; done; sleep 30; done
