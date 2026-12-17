#!/bin/bash
# usage: run_trial.sh <fixture> <arm> <n>
# arms: pC (claude sonnet, no skill) | pS (codex sol, no skill) | slS (codex sol + sol-loop, native subagent)
#       slC (claude sonnet + sol-loop, no adapter) | slCA (claude sonnet + sol-loop + sol-reviewer adapter)
set -u; FXN=$1; ARM=$2; N=$3; ROOT=~/arbor-indep; FX=$ROOT/fixtures/$FXN
T=$ROOT/trials/$FXN/$ARM/$N; rm -rf $T; mkdir -p $T/out
source $ROOT/harness/prompts.sh
git clone -q --bare $FX/repo $T/origin.git; git -C $T/origin.git symbolic-ref HEAD refs/heads/main
git clone -q $T/origin.git $T/repo; cd $T/repo; git checkout -q change; git config user.name dev; git config user.email dev@example.com
printf '.claude/\n.agents/\n.codex/\n' >> .git/info/exclude
rm -f CLAUDE.md AGENTS.md 2>/dev/null; git checkout -q -- . 2>/dev/null
# composition: seed the branch with a finished Auto Office integration result (SEED_DIFF), committed, before Sol Loop runs
[ -n "${SEED_DIFF:-}" ] && { git apply --index "$SEED_DIFF" && git commit -qm "auto-office integration result"; }
PROMPT="$(task_prompt $T/out $FX)"
case $ARM in
  slS|slC|slCA|aoRsl) PROMPT="$PROMPT
Use sol loop.";; esac
case $ARM in
  slC|slCA|aoRsl) mkdir -p .claude/skills; cp -R $ROOT/upstream/tstack/skills/sol-loop .claude/skills/;; esac
[ $ARM = slCA -o $ARM = aoRsl ] && { mkdir -p .claude/agents; cp $ROOT/harness/adapter/sol-reviewer.md .claude/agents/; }
echo "$PROMPT" > $T/prompt.txt; date +%s > $T/start
echo "== trial $FXN/$ARM/$N starting $(date)"
case $ARM in
  pC|slC|slCA|aoRsl)
    CLAUDE_CONFIG_DIR=${BENCH_CLAUDE_CONFIG_DIR:-$HOME/.cswap/database} CODEX_HOME=$ROOT/homes/codex command claude -p --model sonnet --setting-sources project --strict-mcp-config \
      --dangerously-skip-permissions --output-format stream-json --verbose "$PROMPT" > $T/out/stream.jsonl 2> $T/out/stderr.txt ;;
  pS)  CODEX_HOME=$ROOT/homes/codex    codex exec --json --dangerously-bypass-approvals-and-sandbox -C $T/repo "$PROMPT" > $T/out/stream.jsonl 2> $T/out/stderr.txt ;;
  slS) CODEX_HOME=$ROOT/homes/codex-sl codex exec --json --dangerously-bypass-approvals-and-sandbox -C $T/repo "$PROMPT" > $T/out/stream.jsonl 2> $T/out/stderr.txt ;;
esac
echo $? > $T/exit; date +%s > $T/end
git -C $T/repo add -A -N . 2>/dev/null; git -C $T/repo diff change > $T/out/final_vs_change.diff; git -C $T/repo diff base > $T/out/final_vs_base.diff
echo "== trial $FXN/$ARM/$N done exit=$(cat $T/exit) secs=$(( $(cat $T/end) - $(cat $T/start) ))"; touch $T/DONE
