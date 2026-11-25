/**
 * lib/craft/resync-workflow.test.ts
 *
 * Contract tests for .github/workflows/craft-registry-resync.yml.
 * Prevents regression of PR-creation auth, read-only checkout isolation,
 * permissions, and the mandatory human review gate.
 */
import fs from 'fs';
import path from 'path';
import { load as parseYaml } from 'js-yaml';
import { describe, it, expect } from 'vitest';

interface WorkflowStep {
  id?: string;
  name?: string;
  if?: string;
  uses?: string;
  with?: Record<string, unknown>;
  env?: Record<string, unknown>;
  run?: string;
}

interface WorkflowDoc {
  permissions?: Record<string, string>;
  jobs?: {
    resync?: {
      steps?: WorkflowStep[];
    };
  };
}

const WORKFLOW_PATH = path.resolve(
  __dirname,
  '../../.github/workflows/craft-registry-resync.yml',
);
const CRAFT_CI_WORKFLOW_PATH = path.resolve(
  __dirname,
  '../../.github/workflows/craft-ci.yml',
);

describe('craft-registry-resync.yml workflow contract', () => {
  const raw = fs.readFileSync(WORKFLOW_PATH, 'utf8');
  const parsed = parseYaml(raw) as WorkflowDoc;
  const steps = parsed.jobs?.resync?.steps ?? [];

  it('never references the read-only GAIA_SKILL_TREE_RO_TOKEN anywhere in the workflow', () => {
    expect(raw).not.toContain('GAIA_SKILL_TREE_RO_TOKEN');
  });

  it('checks out _skilltree read-only with persist-credentials: false', () => {
    const skillTreeCheckout = steps.find(
      (s) => s.uses?.startsWith('actions/checkout@') && s.with?.path === '_skilltree',
    );
    expect(skillTreeCheckout).toBeDefined();
    expect(skillTreeCheckout?.with?.['persist-credentials']).toBe(false);
  });

  it('preserves write permissions required for opening the resync PR', () => {
    expect(parsed.permissions).toEqual({
      contents: 'write',
      'pull-requests': 'write',
    });
  });

  it('runs PR auth preflight before create-pull-request and falls back to github.token', () => {
    const preflightIdx = steps.findIndex((s) => s.id === 'pr-auth');
    const prIdx = steps.findIndex((s) =>
      s.uses?.startsWith('peter-evans/create-pull-request@'),
    );
    expect(preflightIdx).toBeGreaterThan(-1);
    expect(prIdx).toBeGreaterThan(preflightIdx);

    const preflightStep = steps[preflightIdx];
    expect(JSON.stringify(preflightStep)).toContain('CRAFT_RESYNC_PR_TOKEN');

    const prStep = steps[prIdx];
    const tokenExpr = String(prStep.with?.token ?? '');
    expect(tokenExpr).toContain('secrets.CRAFT_RESYNC_PR_TOKEN');
    expect(tokenExpr).toContain('github.token');
    expect(tokenExpr).not.toContain('GAIA_SKILL_TREE_RO_TOKEN');
    expect(prStep.if).toContain('always()');
    expect(prStep.if).toContain("steps.regenerate.outcome == 'success'");
  });

  it('preserves the mandatory HUMAN GATE in the PR body and does not enable auto-merge', () => {
    const prStep = steps.find((s) =>
      s.uses?.startsWith('peter-evans/create-pull-request@'),
    );
    expect(String(prStep?.with?.body ?? '')).toContain('⚠️ HUMAN GATE');
    expect(raw.toLowerCase()).not.toContain('auto-merge');
    expect(raw).not.toContain('gh pr merge');
  });

  it('craft-ci.yml exposes workflow_dispatch for manual runs on github.token fallback PRs', () => {
    const ciRaw = fs.readFileSync(CRAFT_CI_WORKFLOW_PATH, 'utf8');
    const ciParsed = parseYaml(ciRaw) as { on?: Record<string, unknown> };
    expect(ciParsed.on).toBeDefined();
    expect(Object.prototype.hasOwnProperty.call(ciParsed.on, 'workflow_dispatch')).toBe(true);
  });
});
