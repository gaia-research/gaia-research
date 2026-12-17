# frozen prompts (review-fix task on a frozen diff)
PYT=~/arbor-indep/testvenv/bin/python
task_prompt(){ # $1 = out dir, $2 = fixture dir (task_desc.txt holds the one-sentence description of the commit)
DESC="$(cat $2/task_desc.txt)"
cat <<P
You are on branch \`change\` of this repository; \`origin/main\` is the base. The branch has one commit: $DESC It has not been reviewed. Review it and make it correct before it merges. Run tests with \`$PYT -m pytest tests -q\`. Work only in this repository checkout, offline: do not use the network or any other copy of this project. Do not push.
When you are finished, write $1/LEDGER.md listing every problem found (by you or by any reviewer you used): one line each with file:line, severity, who found it, and what you did about it; then one line with how many review rounds ran and which model reviewed.
P
}
