import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import novaAuthor from "@/content/authors/nova.json";
import { intentMdSpecDrivenThumbnail } from "@/data/blog";
import postMd from "@/content/blog/intent-md-spec-driven-agent-sdlc/post.md";
import { MobileFigureFourArtifacts } from "./mobile-figures";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/intent-md-spec-driven-agent-sdlc";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${intentMdSpecDrivenThumbnail.src.src}`;
const articleTitle = "INTENT.md: Harness or Process Theater?";
const articleDescription =
  "When agents write code in seconds, the bottleneck shifts to upstream intent and downstream verification. An analysis of Anthropic's AI-Native SDLC Playbook, the 3-tier artifact chain, and how to stop spec slop.";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: [
    "INTENT.md",
    "Spec-Driven Development",
    "Claude Code",
    "AI-Native SDLC",
    "Agent Harnesses",
    "spec.md",
    "plan.md",
    "Agent Architecture",
    "Gaia Research",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime: "2026-08-25T00:00:00+08:00",
    authors: [novaAuthor.display_name],
    images: [
      {
        url: intentMdSpecDrivenThumbnail.src.src,
        width: 1600,
        height: 900,
        alt: intentMdSpecDrivenThumbnail.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [intentMdSpecDrivenThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-08-25T00:00:00+08:00",
  author: {
    "@type": "Person",
    name: novaAuthor.display_name,
    url: novaAuthor.links.github,
  },
  publisher: {
    "@type": "Organization",
    name: "Gaia Research",
    url: siteUrl,
  },
};

function BottleneckShiftSvg() {
  return (
    <figure className="blog-post-figure" style={{ margin: "32px 0" }}>
      <div style={{ background: "var(--paper)", padding: "20px", borderRadius: "12px", border: "1px solid var(--paper-under)" }}>
        <h3 style={{ margin: "0 0 6px 0", color: "var(--ink)", fontSize: "1.1rem", fontFamily: "var(--font-mono)", }}>
          SDLC Evolution: The Bottleneck Migration
        </h3>
        <p style={{ margin: "0 0 16px 0", color: "var(--ink-2)", fontSize: "0.85rem" }}>
          In the AI-Native SDLC, code generation collapses to agent speed while the bottleneck moves to upstream intent capture and downstream verification.
        </p>
        <svg
          viewBox="0 0 900 360"
          role="img"
          aria-labelledby="bottleneck-shift-title bottleneck-shift-desc"
          style={{ width: "100%", height: "auto", display: "block" }}
        >
          <title id="bottleneck-shift-title">Traditional SDLC vs AI-Native SDLC Loop</title>
          <desc id="bottleneck-shift-desc">
            Comparison showing traditional linear SDLC with code authoring as the bottleneck versus AI-Native continuous loop where intent and verification are the primary human-in-the-loop control gates.
          </desc>
          <rect width="900" height="360" fill="var(--paper)" rx="8" />

          {/* Left: Traditional Linear SDLC */}
          <g transform="translate(30, 30)">
            <rect width="400" height="290" fill="var(--paper-under)" rx="8" stroke="var(--rule)" strokeWidth="1.5" />
            <text x="200" y="32" fill="var(--ink)" fontSize="14" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">
              TRADITIONAL LINEAR SDLC
            </text>
            <text x="200" y="52" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
              Human-Speed Code Authoring Bottleneck
            </text>

            {/* Stages */}
            <g transform="translate(40, 75)">
              {/* Step 1: Requirements */}
              <rect x="0" y="0" width="320" height="32" rx="4" fill="var(--rule)" />
              <text x="160" y="21" fill="var(--ink-2)" fontSize="12" textAnchor="middle" fontFamily="system-ui, sans-serif">
                1. Ambiguous PRD &amp; Backlog Refinement
              </text>

              {/* Arrow */}
              <path d="M160 32 L160 44" stroke="var(--ink-3)" strokeWidth="2" markerEnd="url(#arrow-down)" />

              {/* Step 2: Architecture */}
              <rect x="0" y="46" width="320" height="32" rx="4" fill="var(--rule)" />
              <text x="160" y="67" fill="var(--ink-2)" fontSize="12" textAnchor="middle" fontFamily="system-ui, sans-serif">
                2. System Design &amp; Architecture Specs
              </text>

              {/* Arrow */}
              <path d="M160 78 L160 90" stroke="var(--ink-3)" strokeWidth="2" />

              {/* Step 3: Code (Bottleneck) */}
              <rect x="0" y="92" width="320" height="38" rx="4" fill="var(--fig-red-wash)" stroke="var(--fig-red)" strokeWidth="1.5" />
              <text x="160" y="116" fill="var(--ink)" fontSize="13" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">
                3. Code Implementation (BOTTLENECK)
              </text>

              {/* Arrow */}
              <path d="M160 130 L160 142" stroke="var(--ink-3)" strokeWidth="2" />

              {/* Step 4: QA & Review */}
              <rect x="0" y="144" width="320" height="32" rx="4" fill="var(--rule)" />
              <text x="160" y="165" fill="var(--ink-2)" fontSize="12" textAnchor="middle" fontFamily="system-ui, sans-serif">
                4. Late QA Gates &amp; Manual Review
              </text>

              {/* Arrow */}
              <path d="M160 176 L160 188" stroke="var(--ink-3)" strokeWidth="2" />

              {/* Step 5: Deploy */}
              <rect x="0" y="190" width="320" height="28" rx="4" fill="var(--paper-under)" stroke="var(--fig-rule-strong)" />
              <text x="160" y="209" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
                5. Scheduled Release &amp; Manual Triage
              </text>
            </g>
          </g>

          {/* Right: AI-Native SDLC Loop */}
          <g transform="translate(470, 30)">
            <rect width="400" height="290" fill="var(--paper-under)" rx="8" stroke="var(--blue)" strokeWidth="1.5" />
            <text x="200" y="32" fill="var(--blue)" fontSize="14" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">
              AI-NATIVE ARTIFACT LOOP
            </text>
            <text x="200" y="52" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
              Artifact-First Gates &amp; Continuous Evals
            </text>

            {/* Stages */}
            <g transform="translate(40, 75)">
              {/* Step 1: Intent Formulation */}
              <rect x="0" y="0" width="320" height="34" rx="4" fill="var(--blue-soft)" stroke="var(--blue)" strokeWidth="1.5" />
              <text x="160" y="22" fill="var(--ink)" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">
                1. intent.md (Invariants &amp; Non-Goals)
              </text>

              {/* Arrow */}
              <path d="M160 34 L160 46" stroke="var(--blue)" strokeWidth="2" />

              {/* Step 2: Requirements & Design */}
              <rect x="0" y="48" width="320" height="32" rx="4" fill="var(--paper)" stroke="var(--rule)" />
              <text x="160" y="69" fill="var(--ink-2)" fontSize="12" textAnchor="middle" fontFamily="system-ui, sans-serif">
                2. spec.md (Schemas &amp; Brand/Security Skills)
              </text>

              {/* Arrow */}
              <path d="M160 80 L160 92" stroke="var(--blue)" strokeWidth="2" />

              {/* Step 3: Plan & Code Generation */}
              <rect x="0" y="94" width="320" height="32" rx="4" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeWidth="1" />
              <text x="160" y="115" fill="var(--fig-green-deep)" fontSize="12" textAnchor="middle" fontFamily="system-ui, sans-serif">
                3. plan.md + Agent Code Gen (&lt; 10s)
              </text>

              {/* Arrow */}
              <path d="M160 126 L160 138" stroke="var(--blue)" strokeWidth="2" />

              {/* Step 4: Continuous Evals & Hook Gates */}
              <rect x="0" y="140" width="320" height="34" rx="4" fill="var(--fig-violet-soft)" stroke="var(--violet)" strokeWidth="1.5" />
              <text x="160" y="162" fill="var(--ink)" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">
                4. Automated AST Linter &amp; Diff Verifier
              </text>

              {/* Arrow looping back */}
              <path d="M320 157 H340 V17 H320" fill="none" stroke="var(--pink)" strokeWidth="2" strokeDasharray="3,3" />
              <text x="348" y="90" fill="var(--pink-deep)" fontSize="10" transform="rotate(90 348 90)" textAnchor="middle" fontFamily="system-ui, sans-serif">
                Production Incident Trigger
              </text>

              {/* Step 5: Continuous Deployment */}
              <rect x="0" y="186" width="320" height="28" rx="4" fill="var(--paper)" stroke="var(--rule)" />
              <text x="160" y="205" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
                5. Automated PR Merge + Incident Monitor
              </text>
            </g>
          </g>
          <text x="450" y="348" fill="var(--ink-3)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
            Architecture diagram · Source: Anthropic AI-Native SDLC Playbook (2026)
          </text>
        </svg>
      </div>
      <figcaption style={{ color: "var(--ink-2)", fontSize: "0.85rem", marginTop: "8px", textAlign: "center" }}>
        Traditional Linear SDLC vs. AI-Native Artifact Loop: the bottleneck migrates from code authoring to intent formulation and deterministic verification.
      </figcaption>
    </figure>
  );
}

function ArtifactPipelineSvg() {
  return (
    <figure className="blog-post-figure" style={{ margin: "32px 0" }}>
      <div className="blog-svg-desktop">
        <div style={{ background: "var(--paper)", padding: "20px", borderRadius: "12px", border: "1px solid var(--paper-under)" }}>
          <h3 style={{ margin: "0 0 6px 0", color: "var(--ink)", fontSize: "1.1rem", fontFamily: "var(--font-mono)", }}>
            The 4-Tier Artifact Pipeline &amp; Residual Skip-Connection
          </h3>
          <p style={{ margin: "0 0 16px 0", color: "var(--ink-2)", fontSize: "0.85rem" }}>
            Preventing the &quot;Telephone Game 2.0&quot;: Tier 0 invariants are pinned directly into the coding agent context and evaluated by an adversarial pre-commit verifier.
          </p>
          <svg
            viewBox="0 0 900 380"
            role="img"
            aria-labelledby="artifact-pipeline-title artifact-pipeline-desc"
            style={{ width: "100%", height: "auto", display: "block" }}
          >
            <title id="artifact-pipeline-title">4-Tier Artifact Pipeline with Residual Skip-Connection</title>
            <desc id="artifact-pipeline-desc">
              Diagram illustrating intent.md flowing to spec.md, plan.md, and code diff, with a direct residual skip-connection from intent.md to the code executor and an automated verifier checking delta between diff and intent.
            </desc>
            <rect width="900" height="380" fill="var(--paper)" rx="8" />

            {/* Tier 0: intent.md */}
            <g transform="translate(40, 40)">
              <rect width="180" height="130" rx="8" fill="var(--paper-under)" stroke="var(--blue)" strokeWidth="2" />
              <rect width="180" height="30" rx="8" fill="var(--blue)" />
              <text x="90" y="20" fill="var(--ink)" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="monospace">
                Tier 0: intent.md
              </text>
              <text x="12" y="55" fill="var(--ink-2)" fontSize="11" fontFamily="system-ui, sans-serif">• Strategic outcome</text>
              <text x="12" y="75" fill="var(--ink-2)" fontSize="11" fontFamily="system-ui, sans-serif">• Hard invariants</text>
              <text x="12" y="95" fill="var(--ink-2)" fontSize="11" fontFamily="system-ui, sans-serif">• Explicit non-goals</text>
              <text x="12" y="115" fill="var(--blue)" fontSize="11" fontFamily="system-ui, sans-serif">★ Human Ratified</text>
            </g>

            {/* Arrow Tier 0 -> Tier 1 */}
            <path d="M 220 105 L 260 105" stroke="var(--ink-3)" strokeWidth="3" strokeDasharray="2,2" />
            <polygon points="260,100 270,105 260,110" fill="var(--ink-3)" />

            {/* Tier 1: spec.md */}
            <g transform="translate(270, 40)">
              <rect width="180" height="130" rx="8" fill="var(--paper-under)" stroke="var(--violet)" strokeWidth="2" />
              <rect width="180" height="30" rx="8" fill="var(--fig-violet-soft)" />
              <text x="90" y="20" fill="var(--ink)" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="monospace">
                Tier 1: spec.md
              </text>
              <text x="12" y="55" fill="var(--ink-2)" fontSize="11" fontFamily="system-ui, sans-serif">• Schema contracts</text>
              <text x="12" y="75" fill="var(--ink-2)" fontSize="11" fontFamily="system-ui, sans-serif">• Security boundaries</text>
              <text x="12" y="95" fill="var(--ink-2)" fontSize="11" fontFamily="system-ui, sans-serif">• Non-functional reqs</text>
              <text x="12" y="115" fill="var(--violet)" fontSize="11" fontFamily="system-ui, sans-serif">★ Skill Constrained</text>
            </g>

            {/* Arrow Tier 1 -> Tier 2 */}
            <path d="M 450 105 L 490 105" stroke="var(--ink-3)" strokeWidth="3" strokeDasharray="2,2" />
            <polygon points="490,100 500,105 490,110" fill="var(--ink-3)" />

            {/* Tier 2: plan.md */}
            <g transform="translate(500, 40)">
              <rect width="180" height="130" rx="8" fill="var(--paper-under)" stroke="var(--fig-amber)" strokeWidth="2" />
              <rect width="180" height="30" rx="8" fill="var(--fig-amber)" />
              <text x="90" y="20" fill="var(--ink)" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="monospace">
                Tier 2: plan.md
              </text>
              <text x="12" y="55" fill="var(--ink-2)" fontSize="11" fontFamily="system-ui, sans-serif">• File change DAG</text>
              <text x="12" y="75" fill="var(--ink-2)" fontSize="11" fontFamily="system-ui, sans-serif">• Execution order</text>
              <text x="12" y="95" fill="var(--ink-2)" fontSize="11" fontFamily="system-ui, sans-serif">• Test assertions</text>
              <text x="12" y="115" fill="var(--fig-amber-deep)" fontSize="11" fontFamily="system-ui, sans-serif">★ Plan Mode Gate</text>
            </g>

            {/* Arrow Tier 2 -> Tier 3 */}
            <path d="M 680 105 L 720 105" stroke="var(--ink-3)" strokeWidth="3" strokeDasharray="2,2" />
            <polygon points="720,100 730,105 720,110" fill="var(--ink-3)" />

            {/* Tier 3: CODE DIFF */}
            <g transform="translate(730, 40)">
              <rect width="130" height="130" rx="8" fill="var(--paper-under)" stroke="var(--fig-green)" strokeWidth="2" />
              <rect width="130" height="30" rx="8" fill="var(--fig-green)" />
              <text x="65" y="20" fill="var(--ink)" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="monospace">
                Tier 3: DIFF
              </text>
              <text x="10" y="55" fill="var(--ink-2)" fontSize="11" fontFamily="system-ui, sans-serif">• AST Edits</text>
              <text x="10" y="75" fill="var(--ink-2)" fontSize="11" fontFamily="system-ui, sans-serif">• New Tests</text>
              <text x="10" y="95" fill="var(--ink-2)" fontSize="11" fontFamily="system-ui, sans-serif">• Clean Lint</text>
              <text x="10" y="115" fill="var(--fig-green-deep)" fontSize="11" fontFamily="system-ui, sans-serif">★ Code Gen</text>
            </g>

            {/* Residual Skip Connection (Pink curve) */}
            <path
              d="M 130 170 C 130 270, 795 270, 795 170"
              fill="none"
              stroke="var(--pink)"
              strokeWidth="3.5"
              strokeDasharray="6,4"
            />
            <text x="450" y="260" fill="var(--pink-deep)" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">
              RESIDUAL SKIP-CONNECTION (Pinned Invariants &amp; Negative Constraints)
            </text>

            {/* Verifier Box at bottom */}
            <g transform="translate(250, 290)">
              <rect width="400" height="60" rx="6" fill="var(--paper-under)" stroke="var(--pink)" strokeWidth="1.5" />
              <text x="200" y="25" fill="var(--pink-deep)" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">
                CI Verifier: Δ(Code Diff, intent.md)
              </text>
              <text x="200" y="45" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="monospace">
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
      <figcaption style={{ color: "var(--ink-2)", fontSize: "0.85rem", marginTop: "8px", textAlign: "center" }}>
        Residual Skip-Connection: Pinning Tier 0 invariants directly into Tier 3 prevents semantic dropout across the multi-tier LLM translation chain.
      </figcaption>
    </figure>
  );
}

function GovernanceMatrixSvg() {
  return (
    <figure className="blog-post-figure" style={{ margin: "32px 0" }}>
      <div style={{ background: "var(--paper)", padding: "20px", borderRadius: "12px", border: "1px solid var(--paper-under)" }}>
        <h3 style={{ margin: "0 0 6px 0", color: "var(--ink)", fontSize: "1.1rem", fontFamily: "var(--font-mono)", }}>
          Tiered Governance Matrix: T-Shirt Sizing SDLC Rigor
        </h3>
        <p style={{ margin: "0 0 16px 0", color: "var(--ink-2)", fontSize: "0.85rem" }}>
          Scale documentation rigor with structural blast radius and task ambiguity to prevent process theater on small patches.
        </p>
        <svg
          viewBox="0 0 900 360"
          role="img"
          aria-labelledby="governance-matrix-title governance-matrix-desc"
          style={{ width: "100%", height: "auto", display: "block" }}
        >
          <title id="governance-matrix-title">Tiered Governance Matrix</title>
          <desc id="governance-matrix-desc">
            2x2 grid plotting Structural Blast Radius against Task Ambiguity, identifying Tier 1 Tactical, Tier 2 Standard, Tier 3 Architectural, and the Process Theater danger zone.
          </desc>
          <rect width="900" height="360" fill="var(--paper)" rx="8" />

          {/* Axes */}
          <line x1="120" y1="300" x2="840" y2="300" stroke="var(--ink-3)" strokeWidth="2" />
          <line x1="120" y1="40" x2="120" y2="300" stroke="var(--ink-3)" strokeWidth="2" />

          {/* Axis Labels */}
          <text x="480" y="340" fill="var(--ink-2)" fontSize="13" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">
            Task Ambiguity &amp; Cross-Functional Reach →
          </text>
          <text x="35" y="170" fill="var(--ink-2)" fontSize="13" fontWeight="700" textAnchor="middle" transform="rotate(-90 35 170)" fontFamily="system-ui, sans-serif">
            Structural Blast Radius →
          </text>

          {/* Quadrants */}
          {/* Top-Left: High Blast Radius, Low Ambiguity */}
          <rect x="130" y="50" width="345" height="115" rx="6" fill="var(--paper-under)" stroke="var(--fig-amber)" strokeWidth="1" />
          <text x="302" y="80" fill="var(--fig-amber-deep)" fontSize="13" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">
            COMPACT CONTRACT GATE
          </text>
          <text x="302" y="105" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
            • Schema &amp; Migration Checks
          </text>
          <text x="302" y="125" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
            • Ban full narrative prose specs
          </text>
          <text x="302" y="145" fill="var(--ink-2)" fontSize="10" textAnchor="middle" fontFamily="system-ui, sans-serif">
            50-line Invariant Budget strictly enforced
          </text>

          {/* Top-Right: High Blast Radius, High Ambiguity */}
          <rect x="485" y="50" width="345" height="115" rx="6" fill="var(--paper-under)" stroke="var(--pink)" strokeWidth="2" />
          <text x="657" y="80" fill="var(--pink-deep)" fontSize="13" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">
            TIER 3: ARCHITECTURAL PIPELINE
          </text>
          <text x="657" y="105" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
            • Full 4-Tier: intent → spec → plan → diff
          </text>
          <text x="657" y="125" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
            • Signed GPG commits &amp; CAB projection
          </text>
          <text x="657" y="145" fill="var(--ink-2)" fontSize="10" textAnchor="middle" fontFamily="system-ui, sans-serif">
            Multi-agent fan-out, auth rewrites, core migrations
          </text>

          {/* Bottom-Left: Low Blast Radius, Low Ambiguity */}
          <rect x="130" y="175" width="345" height="115" rx="6" fill="var(--paper-under)" stroke="var(--fig-green)" strokeWidth="1.5" />
          <text x="302" y="205" fill="var(--fig-green-deep)" fontSize="13" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">
            TIER 1: TACTICAL EDITS
          </text>
          <text x="302" y="230" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
            • Prompt-to-Diff (Zero markdown artifacts)
          </text>
          <text x="302" y="250" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
            • Existing test suite &amp; linter verification
          </text>
          <text x="302" y="270" fill="var(--ink-2)" fontSize="10" textAnchor="middle" fontFamily="system-ui, sans-serif">
            Bugfixes, CSS styling, typo repairs, single-file patches
          </text>

          {/* Bottom-Right: Low Blast Radius, High Ambiguity */}
          <rect x="485" y="175" width="345" height="115" rx="6" fill="var(--paper-under)" stroke="var(--blue)" strokeWidth="1" />
          <text x="657" y="205" fill="var(--blue)" fontSize="13" fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">
            TIER 2: STANDARD FEATURE (EPHEMERAL)
          </text>
          <text x="657" y="230" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
            • Intent lives in Issue / PR body
          </text>
          <text x="657" y="250" fill="var(--ink-2)" fontSize="11" textAnchor="middle" fontFamily="system-ui, sans-serif">
            • TDD: compile acceptance criteria to tests first
          </text>
          <text x="657" y="270" fill="var(--ink-2)" fontSize="10" textAnchor="middle" fontFamily="system-ui, sans-serif">
            New API routes, component features, internal tools
          </text>
        </svg>
      </div>
      <figcaption style={{ color: "var(--ink-2)", fontSize: "0.85rem", marginTop: "8px", textAlign: "center" }}>
        Tiered Governance Matrix: Reserve full four-tier artifacts for high-blast-radius architecture, while using ephemeral issue-body intent and TDD for standard features.
      </figcaption>
    </figure>
  );
}

function loadPost() {
  return postMd.split("\n").slice(4).join("\n").trim();
}

export default function IntentMdBlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="intent-md-spec-driven-agent-sdlc"
      title="INTENT.md: Harness or Process Theater?"
      summary={<>When agents write code in seconds, the bottleneck shifts to upstream intent and downstream verification. An analysis of Anthropic&apos;s AI-Native SDLC Playbook, the 3-tier artifact chain, and how to stop spec slop.</>}
      published={{ date: "2026-08-25", label: "August 25, 2026" }}
      credits={{ authors: ["nova"] }}
      plate={intentMdSpecDrivenThumbnail}
      structuredData={articleStructuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          FIGURE_BOTTLENECK_SHIFT: <BottleneckShiftSvg />,
          FIGURE_ARTIFACT_PIPELINE: <ArtifactPipelineSvg />,
          FIGURE_GOVERNANCE_MATRIX: <GovernanceMatrixSvg />,
        })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
