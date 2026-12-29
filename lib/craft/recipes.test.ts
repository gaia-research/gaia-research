/**
 * lib/craft/recipes.test.ts
 *
 * Unit tests for findRecipe, loadRecipes and skillTreeUrl (lib/craft/recipes.ts)
 * and for findDerivedRecipe (lib/craft/bridges.ts).
 *
 * The registry gives a pair of skills its result in two ways:
 *   - recipes.json comes from the table in registry/combinations.md. It names the
 *     best named skill for a fusion, or the generic skill when there is none.
 *   - bridges.json comes from the prerequisites on the fusion nodes. It names the
 *     generic skill.
 * The fuse route asks findRecipe first and findDerivedRecipe second.
 *
 * data/craft follows whatever gaia-skill-tree has. An upstream bug left the table
 * without rows for a while (fixed by gaia-skill-tree #2789, which reaches the
 * tree's main with #2797), so these tests must pass both with an empty table and
 * with a filled one. Do not pin a row count or assume either state. The two states
 * themselves are tested on small fixed tables.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { findRecipe, skillTreeUrl, loadRecipes } from './recipes';
import { findDerivedRecipe } from './bridges';
import { getAllNamedSkillSlugs, lookupNamedSkill } from './named-index';
import { loadContributors } from './contributors';
import { pairKey } from './types';
import skillsData from '../../data/craft/skills.json';

/** pairKey -> the generic fusions that need exactly those two skills. */
const fusionsByPair = new Map<string, string[]>();
for (const skill of skillsData as Array<{ id: string; type: string; prerequisites?: string[] }>) {
  if (skill.type !== 'fusion' || skill.prerequisites?.length !== 2) continue;
  const key = pairKey(skill.prerequisites[0], skill.prerequisites[1]);
  fusionsByPair.set(key, [...(fusionsByPair.get(key) ?? []), skill.id]);
}

/**
 * How many skills of this contributor are missing from the named index. It keeps
 * one record per slug, so when two contributors use the same slug, one of them is
 * left out. The contributor roster still counts both.
 */
function missingFromIndex(contributor: string): number {
  const indexed = getAllNamedSkillSlugs().filter(
    (slug) => lookupNamedSkill(slug)!.contributor === contributor,
  );
  return (loadContributors().contributors[contributor]?.count ?? 0) - indexed.length;
}

// ---------------------------------------------------------------------------
// loadRecipes — shape of every row, however many there are
// ---------------------------------------------------------------------------

describe('loadRecipes', () => {
  it('returns an array', () => {
    expect(Array.isArray(loadRecipes())).toBe(true);
  });

  it('every present recipe has a non-empty pairKey, result, emoji, and blurb', () => {
    const recipes = loadRecipes();
    for (const r of recipes) {
      expect(r.pairKey).toBeTruthy();
      expect(r.result).toBeTruthy();
      expect(r.emoji).toBeTruthy();
      expect(r.blurb).toBeTruthy();
    }
  });

  it('excludes multi-prereq entries (pairKey === "")', () => {
    const recipes = loadRecipes();
    for (const r of recipes) {
      expect(r.pairKey).not.toBe('');
    }
  });

  it('each present pairKey contains exactly one "+" separator', () => {
    const recipes = loadRecipes();
    for (const r of recipes) {
      expect(r.pairKey.split('+').length).toBe(2);
    }
  });

  it('each present pairKey is the prerequisite pair of a registry fusion', () => {
    // The table writes prerequisites as display names. If one is not matched to
    // its skill id, no player can ever hit that row.
    const unknown = loadRecipes().filter((r) => !fusionsByPair.has(r.pairKey));
    expect(unknown).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// findRecipe — an empty table and a filled table
// ---------------------------------------------------------------------------

describe('findRecipe on a given table', () => {
  const RECIPES_JSON = '../../data/craft/recipes.json';

  async function findRecipeIn(rows: unknown[]): Promise<typeof findRecipe> {
    vi.resetModules();
    vi.doMock(RECIPES_JSON, () => ({ default: rows }));
    return (await import('./recipes')).findRecipe;
  }

  afterEach(() => {
    vi.doUnmock(RECIPES_JSON);
    vi.resetModules();
  });

  it('finds nothing when the table is empty', async () => {
    const find = await findRecipeIn([]);
    expect(find('api-call', 'tool-use')).toBeUndefined();
  });

  it('finds a listed pair in either order, and only that pair', async () => {
    const row = {
      pairKey: 'api-call+tool-use',
      result: 'flow-nexus-platform',
      emoji: '✨',
      blurb: 'Fuse /api-call + /tool-use to unlock /flow-nexus-platform.',
      contributor: 'ruvnet',
      slug: 'flow-nexus-platform',
    };
    const multi = { ...row, pairKey: '', result: 'three-in-one', prereqs: ['a', 'b', 'c'] };
    const find = await findRecipeIn([row, multi]);
    expect(find('api-call', 'tool-use')).toEqual(row);
    expect(find('tool-use', 'api-call')).toEqual(row);
    expect(find('a', 'b')).toBeUndefined();
    expect(find('', '')).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// findRecipe — the synced data
// ---------------------------------------------------------------------------

describe('findRecipe', () => {
  it('answers exactly the pairs the synced table lists', () => {
    const listed = new Set(loadRecipes().map((r) => r.pairKey));
    for (const key of fusionsByPair.keys()) {
      const [a, b] = key.split('+');
      const hit = findRecipe(a, b);
      expect(hit !== undefined, key).toBe(listed.has(key));
      expect(findRecipe(b, a), key).toEqual(hit);
    }
  });

  it('returns undefined for a nonsense pair', () => {
    expect(findRecipe('unicorn-dust', 'time-travel')).toBeUndefined();
  });

  it('returns undefined for empty strings', () => {
    expect(findRecipe('', '')).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// Both lookups together, in the order the fuse route uses
// ---------------------------------------------------------------------------

describe('registry fusions of two skills', () => {
  it('every one gives a result that belongs to that fusion', () => {
    expect(fusionsByPair.size).toBeGreaterThan(0);
    for (const [key, fusions] of fusionsByPair) {
      const [a, b] = key.split('+');
      const recipe = findRecipe(a, b);
      const result = recipe?.result ?? findDerivedRecipe(a, b);
      expect(result, `${key} gives no result`).toBeDefined();
      if (!recipe?.contributor && fusions.includes(result!)) continue;

      // A named skill must implement the fusion. When the index lists the name
      // under someone other than the credited contributor, see the next test.
      const named = lookupNamedSkill(result!);
      expect(named, `${key} gives /${result}, which is not a registry skill`).toBeDefined();
      if (!recipe?.contributor || recipe.contributor === named!.contributor) {
        expect(fusions, `${key} gives /${result}`).toContain(named!.genericSkillRef);
      }
    }
  });

  it('every listed skill is credited to a contributor who has it', () => {
    // contributor -> slugs credited to them that the index lists under someone else
    const sharedSlugs = new Map<string, Set<string>>();
    for (const { pairKey: key, result, contributor } of loadRecipes()) {
      const named = lookupNamedSkill(result);
      if (!contributor || contributor === named?.contributor) continue;
      expect(named, `${key} gives /${result}, which is not a registry skill`).toBeDefined();
      // The indexed skill implements this very fusion, so take the credit as
      // wrong. No two skills share both a name and a two-skill fusion today; if
      // that ever happens, the data can be right and this check must be relaxed.
      expect(
        fusionsByPair.get(key) ?? [],
        `${key} credits ${contributor}, but /${result} is by ${named!.contributor}`,
      ).not.toContain(named!.genericSkillRef);
      sharedSlugs.set(contributor, (sharedSlugs.get(contributor) ?? new Set()).add(result));
    }
    // Otherwise both must have a skill of that name, one of them left out of the
    // index. If the contributor misses fewer than that, a slug has only one owner.
    for (const [contributor, slugs] of sharedSlugs) {
      expect(
        slugs.size,
        `${contributor} is credited with ${[...slugs].join(', ')}, listed under someone else`,
      ).toBeLessThanOrEqual(missingFromIndex(contributor));
    }
  });
});

// ---------------------------------------------------------------------------
// findDerivedRecipe — generic results from the fusion nodes' prerequisites
//
// These pairs and result ids are pinned to catch silent regressions when the
// registry changes. They hold whether or not the table lists the pair.
// ---------------------------------------------------------------------------

describe('findDerivedRecipe', () => {
  it('resolves api-call + tool-use → cloud-platform-management', () => {
    const result = findDerivedRecipe('api-call', 'tool-use');
    expect(result).toBe('cloud-platform-management');
  });

  it('is order-independent for api-call + tool-use', () => {
    expect(findDerivedRecipe('api-call', 'tool-use')).toBe(
      findDerivedRecipe('tool-use', 'api-call'),
    );
  });

  it('resolves multi-agent-debate + swarm-topology-management → advanced-swarm-coordination', () => {
    const result = findDerivedRecipe('multi-agent-debate', 'swarm-topology-management');
    expect(result).toBe('advanced-swarm-coordination');
  });

  it('is order-independent for multi-agent-debate + swarm-topology-management', () => {
    expect(findDerivedRecipe('multi-agent-debate', 'swarm-topology-management')).toBe(
      findDerivedRecipe('swarm-topology-management', 'multi-agent-debate'),
    );
  });

  it('returns undefined for a nonsense pair', () => {
    expect(findDerivedRecipe('unicorn-dust', 'time-travel')).toBeUndefined();
  });

  it('returns undefined for empty strings', () => {
    expect(findDerivedRecipe('', '')).toBeUndefined();
  });

  it('resolves at least one known 2-prereq fusion (registry non-empty check)', () => {
    // agent-environment-setup: prereqs = [document-editing, tool-use], both basic
    const result = findDerivedRecipe('document-editing', 'tool-use');
    expect(result).toBe('agent-environment-setup');
  });
});

// ---------------------------------------------------------------------------
// skillTreeUrl — pure function, unaffected by data source changes
// ---------------------------------------------------------------------------

describe('skillTreeUrl', () => {
  it('builds the correct URL for a known contributor + slug', () => {
    expect(skillTreeUrl('ruvnet', 'swarm-advanced')).toBe(
      'https://gaiaskilltree.com/named/#explorer/ruvnet/swarm-advanced'
    );
  });

  it('builds the correct URL for another contributor', () => {
    expect(skillTreeUrl('mattpocock', 'setup-matt-pocock-skills')).toBe(
      'https://gaiaskilltree.com/named/#explorer/mattpocock/setup-matt-pocock-skills'
    );
  });

  it('returns undefined when contributor is undefined', () => {
    expect(skillTreeUrl(undefined, 'some-skill')).toBeUndefined();
  });

  it('returns undefined when slug is undefined', () => {
    expect(skillTreeUrl('ruvnet', undefined)).toBeUndefined();
  });

  it('returns undefined when both are undefined', () => {
    expect(skillTreeUrl(undefined, undefined)).toBeUndefined();
  });

  it('returns undefined when contributor is empty string', () => {
    expect(skillTreeUrl('', 'some-skill')).toBeUndefined();
  });

  it('returns undefined when slug is empty string', () => {
    expect(skillTreeUrl('ruvnet', '')).toBeUndefined();
  });

  it('URL format is correct: starts with https://gaiaskilltree.com/named/#explorer/', () => {
    const url = skillTreeUrl('testcontrib', 'test-slug');
    expect(url).toMatch(/^https:\/\/gaiaskilltree\.com\/named\/#explorer\//);
  });

  it('URL encodes contributor and slug exactly (no extra encoding)', () => {
    const url = skillTreeUrl('ruvnet', 'swarm-advanced');
    expect(url).toContain('/ruvnet/swarm-advanced');
  });
});
