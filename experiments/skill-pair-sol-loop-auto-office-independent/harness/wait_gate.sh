#!/bin/bash
# wait until the orchestrator pane shows a selection dialog, then print it
until herdr pane read $1 | tail -30 | grep -q "❯ 1\."; do sleep 20; done; herdr pane read $1 | tail -22
