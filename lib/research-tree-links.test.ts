import { describe, expect, it } from "vitest";
import { skills, treeIdOf, treeUrl } from "@/data/research";

// Skill Tree ids are owner/slug with no "skill-" prefix (gaia-research#11).
// Each id below was checked against the published record
// https://gaiaskilltree.com/api/v1/skills/<id>.json (200) and is shown at 2★+.
const SHOWN_IN_TREE: Record<string, string> = {
  "skill-ci-churn": "gaia-research/ci-churn",
  "skill-fuse": "gaia-research/fuse",
};

describe("Skill Tree links", () => {
  it("link only the skills whose Tree dossier is public, under their Tree id", () => {
    const linked = Object.fromEntries(
      skills.filter((skill) => skill.treeId).map((skill) => [skill.slug, skill.treeId]),
    );
    expect(linked).toEqual(SHOWN_IN_TREE);
  });

  it("never derive a Tree id from the repo slug", () => {
    for (const skill of skills) {
      if (!skill.treeId) continue;
      expect(skill.treeId).toMatch(/^[a-z0-9-]+\/[a-z0-9-]+$/);
      expect(skill.treeId).not.toContain("/skill-");
    }
  });

  it("use the Tree's canonical dossier URL", () => {
    expect(treeUrl("gaia-research/ci-churn")).toBe(
      "https://gaiaskilltree.com/named/report.html?id=gaia-research/ci-churn",
    );
    expect(treeIdOf("skill-ci-churn")).toBe("gaia-research/ci-churn");
    expect(treeIdOf("skill-cost")).toBeUndefined();
    expect(treeIdOf("skill-scout-fleet")).toBeUndefined();
  });
});
