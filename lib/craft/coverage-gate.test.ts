/**
 * lib/craft/coverage-gate.test.ts
 *
 * CI reachability-coverage gate (Epic #89 sub-issue #88).
 *
 * FLOOR VALUES RATIFIED 2026-07-24 (founder sign-off — see PR #111): the
 * proportional primaries, absolute watermarks, and structural invariants
 * below (originally plan-recommended, not yet founder-reviewed) are now the
 * accepted floors. Founder gate closed.
 *
 * TWO-TIER DESIGN (see docs/plans/epic-89-sub-88-ci-coverage-gate-plan.md §3.1
 * for full rationale):
 *   Tier 1 — Proportional primaries: self-scaling, primary quality signal.
 *   Tier 2 — Absolute watermarks: catastrophic-loss backstop only.
 *   Structural invariants: exact identities plus regression floors that
 *   preserve existing topology while allowing reviewed upstream expansion.
 *
 * ESCAPE HATCH: Registry EXPANSION always passes (>= semantics). To LOWER a
 * floor (reviewed prune or upstream rename), do so in the SAME COMMIT that
 * lands the corresponding data/craft/ change, with data-diff review sign-off.
 * Do NOT add a blanket env-var skip — if it leaks into craft-ci.yml it removes
 * all teeth. If a scheduled resync workflow (craft-registry-resync.yml)
 * genuinely needs to land a new upstream named skill before a bridge is
 * authored, scope any skip strictly to that workflow — never to craft-ci.yml.
 *
 * This runs `deriveReachability({ write: false })` against the real committed
 * data/craft/*.json (same approach as the "real data smoke test" / "A′
 * integration" tests in reachability.test.ts), but with the explicit intent of
 * failing CI on regression. Rides the existing `Type-check + Vitest (craft
 * lib)` job in .github/workflows/craft-ci.yml — no new workflow, no new job.
 */

import path from 'path';
import { describe, it, expect } from 'vitest';
import skills from '../../data/craft/skills.json';
import namedIndex from '../../data/craft/named-index.json';
import {
  deriveReachability,
  computeNamedBackedTargets,
  collectPrerequisiteAncestors,
  loadRecipeEdges,
} from '../../scripts/craft/derive-reachability';

// Every real-data derivation in this suite reads the committed snapshot, the
// same one the statically imported JSON comes from, never GAIA_CRAFT_OUT_DIR.
const COMMITTED_CRAFT_DIR = path.resolve(__dirname, '../../data/craft');

// ---------------------------------------------------------------------------
// TIER 1 — Proportional primaries (self-scaling quality signal)
// Both sides of each ratio grow together on normal contribution.
// ---------------------------------------------------------------------------
const FLOOR_GAME_SEED_REACHABLE_PCT = 65; // ratified: >= 65% of all skills reachable from seeds
//                                            Math.floor applied; absorbs 1-2 benign renames
const FLOOR_NAMED_BACKED_FUSION_PCT = 60; // ratified: >= 60% of all fusions have named backing
//                                            current 84/130 = 64.6%; 4.6pt buffer
// Derive the denominator from the generated snapshot. Pinning the old 130-node
// topology makes normal upstream expansion look like a coverage improvement.
const TOTAL_FUSION_NODES = skills.filter((skill) => skill.type === 'fusion').length;

// NOTE: reachableNamed/totalNamed is NOT used as a proportional floor.
// Denominator-drift: totalNamed grows when a contributor adds a named skill,
// but the new skill is unreachable until a fusion+bridge is authored. Normal
// contribution pushes the ratio down. Use the absolute watermark below instead.

// ---------------------------------------------------------------------------
// TIER 2 — Absolute watermarks (catastrophic-loss backstop, not quality target)
// Trivially satisfied by a healthy registry. Exist to catch near-empty sync
// slippage that somehow passed assertRegistryShape.
// ---------------------------------------------------------------------------
const FLOOR_NAMED_SKILL_COUNT = 150; // ratified backstop (current 153, buffer 3)
const FLOOR_NAMED_BACKED_FUSION_COUNT = 82; // ratified backstop (current 84, buffer 2)
const FLOOR_DETERMINISTIC_FUSION_COUNT = 87; // ratified backstop (current 89; = 82 + 5)

// ---------------------------------------------------------------------------
// STRUCTURAL INVARIANTS — exact, never buffered
// ---------------------------------------------------------------------------
const FLOOR_INTERNAL_CONNECTIVITY_PCT = 100; // hard invariant
const FLOOR_SEED_BRIDGES_COUNT = 71; // structural >=; growth increases this, only contraction fires
// Baseline topology anchors that were originally generic intermediates. Upstream
// may promote any of them to named-backed fusions (moving them out of
// genericIntermediateFusions), so they must remain in gameSeedReachable.
const BASELINE_TOPOLOGY_ANCHORS = [
  'agent-eval',
  'ghostwrite',
  'knowledge-harvest',
  'plan-and-execute',
  'research',
];

describe('CI reachability-coverage gate (#88)', () => {
  const out = deriveReachability({ outDir: COMMITTED_CRAFT_DIR, write: false });
  const r = out.report;

  // --- Tier 1: Proportional primaries ---

  it(`game-seed reachable % >= ${FLOOR_GAME_SEED_REACHABLE_PCT}% (proportional primary — Metric B)`, () => {
    const pct = Math.floor(r.gameSeedReachablePct);
    if (pct < FLOOR_GAME_SEED_REACHABLE_PCT) {
      throw new Error(
        `[coverage-gate] gameSeedReachablePct REGRESSED\n` +
          `  actual:  ${r.gameSeedReachablePct.toFixed(1)}%\n` +
          `  floor:   ${FLOOR_GAME_SEED_REACHABLE_PCT}%\n` +
          `  Action: check A′ seed bridges are present in bridges.json (run derive-reachability.ts).`,
      );
    }
    expect(pct).toBeGreaterThanOrEqual(FLOOR_GAME_SEED_REACHABLE_PCT);
  });

  it(`named-backed fusion % >= ${FLOOR_NAMED_BACKED_FUSION_PCT}% of total fusions (proportional primary)`, () => {
    const exactPct = (r.namedBackedFusionCount / TOTAL_FUSION_NODES) * 100;
    if (exactPct < FLOOR_NAMED_BACKED_FUSION_PCT) {
      throw new Error(
        `[coverage-gate] namedBackedFusion% REGRESSED\n` +
          `  actual:  ${exactPct.toFixed(1)}% (${r.namedBackedFusionCount}/${TOTAL_FUSION_NODES})\n` +
          `  floor:   ${FLOOR_NAMED_BACKED_FUSION_PCT}%\n` +
          `  Action: check fusion nodes in data/craft/skills.json still have named-skill backing.`,
      );
    }
    expect(exactPct).toBeGreaterThanOrEqual(FLOOR_NAMED_BACKED_FUSION_PCT);
  });

  // --- Tier 2: Absolute watermarks ---

  it(`named skill count >= ${FLOOR_NAMED_SKILL_COUNT} (watermark — catastrophic-loss backstop)`, () => {
    if (r.reachableNamedSkillCount < FLOOR_NAMED_SKILL_COUNT) {
      throw new Error(
        `[coverage-gate] reachableNamedSkillCount REGRESSED\n` +
          `  actual:  ${r.reachableNamedSkillCount}\n` +
          `  floor:   ${FLOOR_NAMED_SKILL_COUNT}\n` +
          `  shortfall: ${FLOOR_NAMED_SKILL_COUNT - r.reachableNamedSkillCount} named skill(s) lost\n` +
          `  Action: run sync-skill-tree.ts and re-derive, or investigate lost named skills.`,
      );
    }
    expect(r.reachableNamedSkillCount).toBeGreaterThanOrEqual(FLOOR_NAMED_SKILL_COUNT);
  });

  it(`named-backed fusion count >= ${FLOOR_NAMED_BACKED_FUSION_COUNT} (watermark)`, () => {
    if (r.namedBackedFusionCount < FLOOR_NAMED_BACKED_FUSION_COUNT) {
      throw new Error(
        `[coverage-gate] namedBackedFusionCount REGRESSED\n` +
          `  actual:  ${r.namedBackedFusionCount}\n` +
          `  floor:   ${FLOOR_NAMED_BACKED_FUSION_COUNT}\n` +
          `  shortfall: ${FLOOR_NAMED_BACKED_FUSION_COUNT - r.namedBackedFusionCount} fusion(s) lost\n` +
          `  Action: check that fusion nodes in data/craft/skills.json still have named-skill backing.`,
      );
    }
    expect(r.namedBackedFusionCount).toBeGreaterThanOrEqual(FLOOR_NAMED_BACKED_FUSION_COUNT);
  });

  it(`deterministic fusion reach >= ${FLOOR_DETERMINISTIC_FUSION_COUNT} (watermark)`, () => {
    if (r.deterministicFusionReachCount < FLOOR_DETERMINISTIC_FUSION_COUNT) {
      throw new Error(
        `[coverage-gate] deterministicFusionReachCount REGRESSED\n` +
          `  actual:  ${r.deterministicFusionReachCount}\n` +
          `  floor:   ${FLOOR_DETERMINISTIC_FUSION_COUNT}\n` +
          `  Action: run derive-reachability and verify genericIntermediateFusions list.`,
      );
    }
    expect(r.deterministicFusionReachCount).toBeGreaterThanOrEqual(FLOOR_DETERMINISTIC_FUSION_COUNT);
  });

  // --- Structural invariants and expansion-safe topology floors ---

  it(`internal connectivity === ${FLOOR_INTERNAL_CONNECTIVITY_PCT}% (hard invariant)`, () => {
    expect(r.internalConnectivityPct).toBe(FLOOR_INTERNAL_CONNECTIVITY_PCT);
  });

  it('deterministicFusionReachCount === namedBackedFusionCount + genericIntermediateFusions.length', () => {
    // Derived identity: 89 = 84 + 5 (87 = 82 + 5 at floor). Catches algorithm
    // bugs that inflate one count without the other.
    expect(r.deterministicFusionReachCount).toBe(
      r.namedBackedFusionCount + r.genericIntermediateFusions.length,
    );
  });

  it('retains all baseline topology anchors in gameSeedReachable and keeps genericIntermediateFusions strictly unbacked ancestors', () => {
    expect(out.gameSeedReachable).toEqual(
      expect.arrayContaining(BASELINE_TOPOLOGY_ANCHORS),
    );

    const namedSkillsMap = namedIndex.skills as Record<string, { g?: string }>;
    const directNamedSlugs = new Set(Object.keys(namedSkillsMap));
    const genericRefs = new Set(
      Object.values(namedSkillsMap)
        .map((rec) => rec.g)
        .filter((g): g is string => Boolean(g)),
    );
    // Same hyperedge set as deriveReachability: inline prerequisites + recipes.json.
    const requiredAncestors = collectPrerequisiteAncestors(
      computeNamedBackedTargets(skills, namedIndex),
      skills,
      // Explicit path: same committed snapshot as the statically imported JSON,
      // never GAIA_CRAFT_OUT_DIR.
      loadRecipeEdges(COMMITTED_CRAFT_DIR),
    );

    for (const id of r.genericIntermediateFusions) {
      expect(directNamedSlugs.has(id), `${id} is directly named`).toBe(false);
      expect(genericRefs.has(id), `${id} is named-backed via genericSkillRef`).toBe(false);
      expect(
        requiredAncestors.has(id),
        `${id} is in genericIntermediateFusions without being a prerequisite of any named-backed fusion`,
      ).toBe(true);
    }
  });

  it('reachable + unreachable === totalRegistrySkills (accounting invariant)', () => {
    expect(out.reachable.length + out.unreachable.length).toBe(r.totalRegistrySkills);
  });

  it('gameSeedReachableCount === seedBridges.length + deterministicFusionReachCount (composite check)', () => {
    // Makes the gate self-auditing: individual floors could all pass while the
    // composite is wrong if the target-scoped closure accidentally admits
    // extra basics.
    expect(r.gameSeedReachableCount).toBe(out.seedBridges.length + r.deterministicFusionReachCount);
  });

  it(`seedBridges count >= ${FLOOR_SEED_BRIDGES_COUNT} (structural >=; growth increases this, only contraction fires)`, () => {
    // NOT a catastrophic-loss watermark — this is a structural >= invariant.
    // A strict toBe(71) would false-break CI the moment upstream adds a named
    // skill backed by a new root basic (the intended growth path). >= lets the
    // registry grow freely.
    if (out.seedBridges.length < FLOOR_SEED_BRIDGES_COUNT) {
      throw new Error(
        `[coverage-gate] seedBridges count REGRESSED\n` +
          `  actual: ${out.seedBridges.length}\n` +
          `  floor: ${FLOOR_SEED_BRIDGES_COUNT}\n` +
          `  If a registry sync removed basic nodes from the named-backed closure, update after founder ack.`,
      );
    }
    expect(out.seedBridges.length).toBeGreaterThanOrEqual(FLOOR_SEED_BRIDGES_COUNT);
  });
});

describe('coverage-gate semantic fixture — generic intermediate graduation', () => {
  it('removes a promoted intermediate from genericIntermediateFusions while keeping it in gameSeedReachable and preserving accounting', () => {
    const fixtureSkills = [
      { id: 'basic-a', name: '/basic-a', type: 'basic' as const },
      { id: 'basic-b', name: '/basic-b', type: 'basic' as const },
      { id: 'basic-c', name: '/basic-c', type: 'basic' as const },
      {
        id: 'generic-intermediate',
        name: '/generic-intermediate',
        type: 'fusion' as const,
        prerequisites: ['basic-a', 'basic-b'],
      },
      {
        id: 'named-target',
        name: '/named-target',
        type: 'fusion' as const,
        prerequisites: ['generic-intermediate', 'basic-c'],
      },
      {
        id: 'unbridged-generic',
        name: '/unbridged-generic',
        type: 'fusion' as const,
        prerequisites: ['basic-b', 'basic-c'],
      },
    ];

    const before = deriveReachability({ outDir: COMMITTED_CRAFT_DIR,
      skillsOverride: fixtureSkills,
      edgesOverride: [],
      namedIndexOverride: {
        skills: {
          'named-target': { c: 'alice', t: 'Named Target' },
        },
      },
      write: false,
    });

    expect(before.report.genericIntermediateFusions).toEqual(['generic-intermediate']);
    expect(before.gameSeedReachable).toContain('generic-intermediate');
    expect(before.gameSeedReachable).not.toContain('unbridged-generic');
    expect(before.report.namedBackedFusionCount).toBe(1);
    expect(before.report.deterministicFusionReachCount).toBe(2);

    // Promote generic-intermediate via genericSkillRef (mirrors ghostwrite/knowledge-harvest/research)
    const after = deriveReachability({ outDir: COMMITTED_CRAFT_DIR,
      skillsOverride: fixtureSkills,
      edgesOverride: [],
      namedIndexOverride: {
        skills: {
          'named-target': { c: 'alice', t: 'Named Target' },
          'promoted-skill': { c: 'bob', t: 'Promoted Skill', g: 'generic-intermediate' },
        },
      },
      write: false,
    });

    expect(after.report.genericIntermediateFusions).toEqual([]);
    expect(after.gameSeedReachable).toContain('generic-intermediate');
    expect(after.gameSeedReachable).not.toContain('unbridged-generic');
    expect(after.report.namedBackedFusionCount).toBe(2);
    expect(after.report.deterministicFusionReachCount).toBe(
      after.report.namedBackedFusionCount + after.report.genericIntermediateFusions.length,
    );
    expect(after.report.gameSeedReachableCount).toBe(
      after.seedBridges.length + after.report.deterministicFusionReachCount,
    );
  });
});
