# Probe n1 — original Sol Loop run natively in Codex (functional observation, NOT a trial)
Runtime: Codex CLI 0.172.0, scoped CODEX_HOME holding the byte-identical `skills/sol-loop/SKILL.md` (sha256 in `protocol/pair-manifest.json`), orchestrator `gpt-6.2-sol@high`, `codex exec --json -s workspace-write`, trigger `$sol-loop`.
Fixture: the RETIRED v1 F2 fixture, used only because it was at hand; **no defect-count claim is made from this probe**.
What the runtime record shows (`rollout-facts.json`; raw rollouts stay local, hashes in `raw-rollout.sha256`):
- activation: SKILL.md injected as a `<skill>` item and read; the agent announced the skill.
- reviewer: the agent first called the T3 `orchestrator_capabilities` tool (absent), then `spawn_agent` (task_name sol, model gpt-6.2-sol, fork_turns none) -> a separate child thread (depth 1) that ran **gpt-6.2-sol at effort low** (orchestrator: high) with the inherited **workspace-write** sandbox; rounds 2-3 were `followup_task` to the saved child, as the skill says.
- audit: spawn/send message bodies are encrypted; the `--json` stream carries no spawn events. Child tokens (~405k) are in the rollout; the orchestrator reported "usage unavailable" (compliant with the skill).
- outcome: 3 rounds, child verdict approve (orchestrator's paraphrase), diff grew; author and reviewer are the same model family, so "independent" means separate context only.
