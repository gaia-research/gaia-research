#!/bin/bash
# usage: ao_setup.sh <fixture> <arm aoN|aoR|aoS> <n>  -> prepares trial dir, prints prompt path. Orchestrator is started interactively in a Herdr pane.
set -u; FXN=$1; ARM=$2; N=$3; ROOT=~/arbor-indep; FX=$ROOT/fixtures/$FXN
T=$ROOT/trials/$FXN/$ARM/$N; rm -rf $T; mkdir -p $T/out $T/office-data $T/office-state
source $ROOT/harness/prompts.sh
git clone -q --bare $FX/repo $T/origin.git; git -C $T/origin.git symbolic-ref HEAD refs/heads/main
git clone -q $T/origin.git $T/repo; cd $T/repo; git checkout -q change; git config user.name dev; git config user.email dev@example.com
printf '.claude/\n.agents/\n.codex/\n.office/\n.auto-office/\n' >> .git/info/exclude
mkdir -p .claude/skills/auto-office; cp $ROOT/upstream/auto-office/SKILL.md .claude/skills/auto-office/
P="/auto-office $(task_prompt $T/out $FX)
Local repo, no GitHub remote: skip the tracking issue and use --no-prs. End state: ask. Use claude/sonnet as the executor."
[ $ARM != aoN ] && P="$P Use a gear that includes independent code review."
[ $ARM = aoS ] && P="$P Pin the code reviewer to codex/gpt-6-sol."
echo "$P" > $T/prompt.txt; date +%s > $T/start
cat > $T/launch.sh <<L
cd $T/repo && export OFFICE_DATA_HOME=$T/office-data OFFICE_STATE_HOME=$T/office-state PATH=$ROOT/venv/bin:\$PATH && cswap database --model sonnet --setting-sources project --dangerously-skip-permissions
L
chmod +x $T/launch.sh; echo $T
