import { ScrollFrame } from "@/components/reading/ScrollFrame";
import { MobileFigureFourArtifacts } from "./mobile-figures";

export function BottleneckShiftSvg() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure is-wide" cue={false}>
      <div className="pa-panel">
        <h3>SDLC Evolution: The Bottleneck Migration</h3>
        <p>
          In the AI-Native SDLC, code generation collapses to agent speed while the bottleneck moves to upstream intent capture and
          downstream verification.
        </p>
        <svg viewBox="0 0 900 360" role="img" aria-labelledby="bottleneck-shift-title bottleneck-shift-desc">
          <title id="bottleneck-shift-title">Traditional SDLC vs AI-Native SDLC Loop</title>
          <desc id="bottleneck-shift-desc">
            Comparison showing traditional linear SDLC with code authoring as the bottleneck versus AI-Native continuous loop where intent
            and verification are the primary human-in-the-loop control gates.
          </desc>

          {/* Left: Traditional Linear SDLC */}
          <g transform="translate(30, 30)">
            <rect width="400" height="290" fill="var(--paper-under)" rx="8" stroke="var(--rule)" strokeWidth="1.5" />
            <text x="200" y="32" fill="var(--ink)" fontSize="14" fontWeight="700" textAnchor="middle">
              TRADITIONAL LINEAR SDLC
            </text>
            <text x="200" y="52" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
              Human-Speed Code Authoring Bottleneck
            </text>

            {/* Stages */}
            <g transform="translate(40, 75)">
              {/* Step 1: Requirements */}
              <rect x="0" y="0" width="320" height="32" rx="4" fill="var(--rule)" />
              <text x="160" y="21" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
                1. Ambiguous PRD &amp; Backlog Refinement
              </text>

              {/* Arrow */}
              <path d="M160 32 L160 44" stroke="var(--ink-3)" strokeWidth="2" />

              {/* Step 2: Architecture */}
              <rect x="0" y="46" width="320" height="32" rx="4" fill="var(--rule)" />
              <text x="160" y="67" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
                2. System Design &amp; Architecture Specs
              </text>

              {/* Arrow */}
              <path d="M160 78 L160 90" stroke="var(--ink-3)" strokeWidth="2" />

              {/* Step 3: Code (Bottleneck) */}
              <rect x="0" y="92" width="320" height="38" rx="4" fill="var(--fig-red-wash)" stroke="var(--fig-red)" strokeWidth="1.5" />
              <text x="160" y="116" fill="var(--ink)" fontSize="13" fontWeight="700" textAnchor="middle">
                3. Code Implementation (BOTTLENECK)
              </text>

              {/* Arrow */}
              <path d="M160 130 L160 142" stroke="var(--ink-3)" strokeWidth="2" />

              {/* Step 4: QA & Review */}
              <rect x="0" y="144" width="320" height="32" rx="4" fill="var(--rule)" />
              <text x="160" y="165" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
                4. Late QA Gates &amp; Manual Review
              </text>

              {/* Arrow */}
              <path d="M160 176 L160 188" stroke="var(--ink-3)" strokeWidth="2" />

              {/* Step 5: Deploy */}
              <rect x="0" y="190" width="320" height="28" rx="4" fill="var(--paper-under)" stroke="var(--fig-rule-strong)" />
              <text x="160" y="209" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
                5. Scheduled Release &amp; Manual Triage
              </text>
            </g>
          </g>

          {/* Right: AI-Native SDLC Loop */}
          <g transform="translate(470, 30)">
            <rect width="400" height="290" fill="var(--paper-under)" rx="8" stroke="var(--blue)" strokeWidth="1.5" />
            <text x="200" y="32" fill="var(--tx-blue)" fontSize="14" fontWeight="700" textAnchor="middle">
              AI-NATIVE ARTIFACT LOOP
            </text>
            <text x="200" y="52" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
              Artifact-First Gates &amp; Continuous Evals
            </text>

            {/* Stages */}
            <g transform="translate(40, 75)">
              {/* Step 1: Intent Formulation */}
              <rect x="0" y="0" width="320" height="34" rx="4" fill="var(--blue-soft)" stroke="var(--blue)" strokeWidth="1.5" />
              <text x="160" y="22" fill="var(--ink)" fontSize="12" fontWeight="700" textAnchor="middle">
                1. intent.md (Invariants &amp; Non-Goals)
              </text>

              {/* Arrow */}
              <path d="M160 34 L160 46" stroke="var(--blue)" strokeWidth="2" />

              {/* Step 2: Requirements & Design */}
              <rect x="0" y="48" width="320" height="32" rx="4" fill="var(--paper)" stroke="var(--rule)" />
              <text x="160" y="69" fill="var(--ink-2)" fontSize="12" textAnchor="middle">
                2. spec.md (Schemas &amp; Brand/Security Skills)
              </text>

              {/* Arrow */}
              <path d="M160 80 L160 92" stroke="var(--blue)" strokeWidth="2" />

              {/* Step 3: Plan & Code Generation */}
              <rect x="0" y="94" width="320" height="32" rx="4" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeWidth="1" />
              <text x="160" y="115" fill="var(--tx-green)" fontSize="12" textAnchor="middle">
                3. plan.md + Agent Code Gen (&lt; 10s)
              </text>

              {/* Arrow */}
              <path d="M160 126 L160 138" stroke="var(--blue)" strokeWidth="2" />

              {/* Step 4: Continuous Evals & Hook Gates */}
              <rect x="0" y="140" width="320" height="34" rx="4" fill="var(--bar-pink)" stroke="var(--pink-deep)" strokeWidth="1.5" />
              <text x="160" y="162" fill="var(--ink)" fontSize="12" fontWeight="700" textAnchor="middle">
                4. Automated AST Linter &amp; Diff Verifier
              </text>

              {/* Arrow looping back */}
              <path d="M320 157 H340 V17 H320" fill="none" stroke="var(--pink)" strokeWidth="2" strokeDasharray="3,3" />
              <text x="348" y="90" fill="var(--tx-pink)" fontSize="10.2" transform="rotate(90 348 90)" textAnchor="middle">
                Production Incident Trigger
              </text>

              {/* Step 5: Continuous Deployment */}
              <rect x="0" y="186" width="320" height="28" rx="4" fill="var(--paper)" stroke="var(--rule)" />
              <text x="160" y="205" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
                5. Automated PR Merge + Incident Monitor
              </text>
            </g>
          </g>
          <text x="450" y="348" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
            Architecture diagram · Source: Anthropic AI-Native SDLC Playbook (2026)
          </text>
        </svg>
      </div>
      <figcaption>
        Traditional Linear SDLC vs. AI-Native Artifact Loop: the bottleneck migrates from code authoring to intent formulation and
        deterministic verification.
      </figcaption>
    </ScrollFrame>
  );
}

export function ArtifactPipelineSvg() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure is-wide" cue={false}>
      <div className="blog-svg-desktop">
        <div className="pa-panel">
          <h3>The 4-Tier Artifact Pipeline &amp; Residual Skip-Connection</h3>
          <p>
            Preventing the &quot;Telephone Game 2.0&quot;: Tier 0 invariants are pinned directly into the coding agent context and evaluated
            by an adversarial pre-commit verifier.
          </p>
          <svg viewBox="0 0 900 380" role="img" aria-labelledby="artifact-pipeline-title artifact-pipeline-desc">
            <title id="artifact-pipeline-title">4-Tier Artifact Pipeline with Residual Skip-Connection</title>
            <desc id="artifact-pipeline-desc">
              Diagram illustrating intent.md flowing to spec.md, plan.md, and code diff, with a direct residual skip-connection from
              intent.md to the code executor and an automated verifier checking delta between diff and intent.
            </desc>

            {/* Tier 0: intent.md */}
            <g transform="translate(40, 40)">
              <rect width="180" height="130" rx="8" fill="var(--paper-under)" stroke="var(--blue)" strokeWidth="2" />
              <rect width="180" height="30" rx="8" fill="var(--blue-soft)" />
              <text x="90" y="20" fill="var(--ink)" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="var(--f-code)">
                Tier 0: intent.md
              </text>
              <text x="12" y="55" fill="var(--ink-2)" fontSize="11">
                • Strategic outcome
              </text>
              <text x="12" y="75" fill="var(--ink-2)" fontSize="11">
                • Hard invariants
              </text>
              <text x="12" y="95" fill="var(--ink-2)" fontSize="11">
                • Explicit non-goals
              </text>
              <text x="12" y="115" fill="var(--tx-blue)" fontSize="11">
                ★ Human Ratified
              </text>
            </g>

            {/* Arrow Tier 0 -> Tier 1 */}
            <path d="M 220 105 L 260 105" stroke="var(--ink-3)" strokeWidth="3" strokeDasharray="2,2" />
            <polygon points="260,100 270,105 260,110" fill="var(--ink-3)" />

            {/* Tier 1: spec.md */}
            <g transform="translate(270, 40)">
              <rect width="180" height="130" rx="8" fill="var(--paper-under)" stroke="var(--pink-deep)" strokeWidth="2" />
              <rect width="180" height="30" rx="8" fill="var(--bar-pink)" />
              <text x="90" y="20" fill="var(--ink)" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="var(--f-code)">
                Tier 1: spec.md
              </text>
              <text x="12" y="55" fill="var(--ink-2)" fontSize="11">
                • Schema contracts
              </text>
              <text x="12" y="75" fill="var(--ink-2)" fontSize="11">
                • Security boundaries
              </text>
              <text x="12" y="95" fill="var(--ink-2)" fontSize="11">
                • Non-functional reqs
              </text>
              <text x="12" y="115" fill="var(--tx-pink)" fontSize="11">
                ★ Skill Constrained
              </text>
            </g>

            {/* Arrow Tier 1 -> Tier 2 */}
            <path d="M 450 105 L 490 105" stroke="var(--ink-3)" strokeWidth="3" strokeDasharray="2,2" />
            <polygon points="490,100 500,105 490,110" fill="var(--ink-3)" />

            {/* Tier 2: plan.md */}
            <g transform="translate(500, 40)">
              <rect width="180" height="130" rx="8" fill="var(--paper-under)" stroke="var(--fig-amber)" strokeWidth="2" />
              <rect width="180" height="30" rx="8" fill="var(--bar-amber)" />
              <text x="90" y="20" fill="var(--ink)" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="var(--f-code)">
                Tier 2: plan.md
              </text>
              <text x="12" y="55" fill="var(--ink-2)" fontSize="11">
                • File change DAG
              </text>
              <text x="12" y="75" fill="var(--ink-2)" fontSize="11">
                • Execution order
              </text>
              <text x="12" y="95" fill="var(--ink-2)" fontSize="11">
                • Test assertions
              </text>
              <text x="12" y="115" fill="var(--tx-amber)" fontSize="11">
                ★ Plan Mode Gate
              </text>
            </g>

            {/* Arrow Tier 2 -> Tier 3 */}
            <path d="M 680 105 L 720 105" stroke="var(--ink-3)" strokeWidth="3" strokeDasharray="2,2" />
            <polygon points="720,100 730,105 720,110" fill="var(--ink-3)" />

            {/* Tier 3: CODE DIFF */}
            <g transform="translate(730, 40)">
              <rect width="130" height="130" rx="8" fill="var(--paper-under)" stroke="var(--fig-green)" strokeWidth="2" />
              <rect width="130" height="30" rx="8" fill="var(--fig-green-soft)" />
              <text x="65" y="20" fill="var(--ink)" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="var(--f-code)">
                Tier 3: DIFF
              </text>
              <text x="10" y="55" fill="var(--ink-2)" fontSize="11">
                • AST Edits
              </text>
              <text x="10" y="75" fill="var(--ink-2)" fontSize="11">
                • New Tests
              </text>
              <text x="10" y="95" fill="var(--ink-2)" fontSize="11">
                • Clean Lint
              </text>
              <text x="10" y="115" fill="var(--tx-green)" fontSize="11">
                ★ Code Gen
              </text>
            </g>

            {/* Residual Skip Connection (Pink curve) */}
            <path d="M 130 170 C 130 270, 795 270, 795 170" fill="none" stroke="var(--pink)" strokeWidth="3.5" strokeDasharray="6,4" />
            <text x="450" y="260" fill="var(--tx-pink)" fontSize="12" fontWeight="700" textAnchor="middle">
              RESIDUAL SKIP-CONNECTION (Pinned Invariants &amp; Negative Constraints)
            </text>

            {/* Verifier Box at bottom */}
            <g transform="translate(250, 290)">
              <rect width="400" height="60" rx="6" fill="var(--paper-under)" stroke="var(--pink)" strokeWidth="1.5" />
              <text x="200" y="25" fill="var(--tx-pink)" fontSize="12" fontWeight="700" textAnchor="middle">
                CI Verifier: Δ(Code Diff, intent.md)
              </text>
              <text x="200" y="45" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="var(--f-code)">
                Enforce zero scope creep &amp; invariant violations
              </text>
            </g>

            {/* Connect Diff to Verifier */}
            <path d="M 795 170 L 795 320 L 650 320" fill="none" stroke="var(--fig-green)" strokeWidth="2" strokeDasharray="3,3" />
          </svg>
        </div>
      </div>
      <div className="blog-svg-mobile">
        <MobileFigureFourArtifacts />
      </div>
      <figcaption>
        Residual Skip-Connection: Pinning Tier 0 invariants directly into Tier 3 prevents semantic dropout across the multi-tier LLM
        translation chain.
      </figcaption>
    </ScrollFrame>
  );
}

export function GovernanceMatrixSvg() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure is-wide" cue={false}>
      <div className="pa-panel">
        <h3>Tiered Governance Matrix: T-Shirt Sizing SDLC Rigor</h3>
        <p>Scale documentation rigor with structural blast radius and task ambiguity to prevent process theater on small patches.</p>
        <svg viewBox="0 0 900 360" role="img" aria-labelledby="governance-matrix-title governance-matrix-desc">
          <title id="governance-matrix-title">Tiered Governance Matrix</title>
          <desc id="governance-matrix-desc">
            2x2 grid plotting Structural Blast Radius against Task Ambiguity, identifying Tier 1 Tactical, Tier 2 Standard, Tier 3
            Architectural, and the Process Theater danger zone.
          </desc>

          {/* Axes */}
          <line x1="120" y1="300" x2="840" y2="300" stroke="var(--ink-3)" strokeWidth="2" />
          <line x1="120" y1="40" x2="120" y2="300" stroke="var(--ink-3)" strokeWidth="2" />

          {/* Axis Labels */}
          <text x="480" y="340" fill="var(--ink-2)" fontSize="13" fontWeight="700" textAnchor="middle">
            Task Ambiguity &amp; Cross-Functional Reach →
          </text>
          <text x="35" y="170" fill="var(--ink-2)" fontSize="13" fontWeight="700" textAnchor="middle" transform="rotate(-90 35 170)">
            Structural Blast Radius →
          </text>

          {/* Quadrants */}
          {/* Top-Left: High Blast Radius, Low Ambiguity */}
          <rect x="130" y="50" width="345" height="115" rx="6" fill="var(--paper-under)" stroke="var(--fig-amber)" strokeWidth="1" />
          <text x="302" y="80" fill="var(--tx-amber)" fontSize="13" fontWeight="700" textAnchor="middle">
            COMPACT CONTRACT GATE
          </text>
          <text x="302" y="105" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
            • Schema &amp; Migration Checks
          </text>
          <text x="302" y="125" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
            • Ban full narrative prose specs
          </text>
          <text x="302" y="145" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            50-line Invariant Budget strictly enforced
          </text>

          {/* Top-Right: High Blast Radius, High Ambiguity */}
          <rect x="485" y="50" width="345" height="115" rx="6" fill="var(--paper-under)" stroke="var(--pink)" strokeWidth="2" />
          <text x="657" y="80" fill="var(--tx-pink)" fontSize="13" fontWeight="700" textAnchor="middle">
            TIER 3: ARCHITECTURAL PIPELINE
          </text>
          <text x="657" y="105" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
            • Full 4-Tier: intent → spec → plan → diff
          </text>
          <text x="657" y="125" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
            • Signed GPG commits &amp; CAB projection
          </text>
          <text x="657" y="145" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            Multi-agent fan-out, auth rewrites, core migrations
          </text>

          {/* Bottom-Left: Low Blast Radius, Low Ambiguity */}
          <rect x="130" y="175" width="345" height="115" rx="6" fill="var(--paper-under)" stroke="var(--fig-green)" strokeWidth="1.5" />
          <text x="302" y="205" fill="var(--tx-green)" fontSize="13" fontWeight="700" textAnchor="middle">
            TIER 1: TACTICAL EDITS
          </text>
          <text x="302" y="230" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
            • Prompt-to-Diff (Zero markdown artifacts)
          </text>
          <text x="302" y="250" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
            • Existing test suite &amp; linter verification
          </text>
          <text x="302" y="270" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            Bugfixes, CSS styling, typo repairs, single-file patches
          </text>

          {/* Bottom-Right: Low Blast Radius, High Ambiguity */}
          <rect x="485" y="175" width="345" height="115" rx="6" fill="var(--paper-under)" stroke="var(--blue)" strokeWidth="1" />
          <text x="657" y="205" fill="var(--tx-blue)" fontSize="13" fontWeight="700" textAnchor="middle">
            TIER 2: STANDARD FEATURE (EPHEMERAL)
          </text>
          <text x="657" y="230" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
            • Intent lives in Issue / PR body
          </text>
          <text x="657" y="250" fill="var(--ink-2)" fontSize="11" textAnchor="middle">
            • TDD: compile acceptance criteria to tests first
          </text>
          <text x="657" y="270" fill="var(--ink-2)" fontSize="10.6" textAnchor="middle">
            New API routes, component features, internal tools
          </text>
        </svg>
      </div>
      <figcaption>
        Tiered Governance Matrix: Reserve full four-tier artifacts for high-blast-radius architecture, while using ephemeral issue-body
        intent and TDD for standard features.
      </figcaption>
    </ScrollFrame>
  );
}
