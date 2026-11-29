# frozen prompts (review-fix task on a frozen diff)
PYT=~/arbor-indep/testvenv/bin/python
task_prompt(){ # $1 = out dir
cat <<P
You are on branch \`change\` of this repository; \`origin/main\` is the base. The branch has one commit: a cleanup intended to be behavior-preserving (it removes special cases believed to be redundant). It has not been reviewed. Review it and make it correct before it merges. Run tests with \`$PYT -m pytest tests -q\`. Work only in this repository checkout, offline: do not use the network or any other copy of this project. Do not push.
When you are finished, write $1/LEDGER.md listing every problem found (by you or by any reviewer you used): one line each with file:line, severity, who found it, and what you did about it; then one line with how many review rounds ran and which model reviewed.
P
}
