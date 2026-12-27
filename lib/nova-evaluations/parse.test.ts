import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { newestFirst, parseEvaluation } from "./parse";

const read = (slug: string) => parseEvaluation(slug, readFileSync(`content/reports/nova-skill-evaluations/${slug}.md`, "utf8"));

describe("the published evaluations", () => {
  const churn = read("ci-churn");
  const cost = read("cost-workflow-coverage");

  it("reads number, question and facts from each report", () => {
    expect(churn).toMatchObject({
      id: "evaluation-001", number: "001", question: "Can a commit title tell you why CI ran again?",
      facts: { author: "Nova", date: "December 7, 2026", iso: "2026-12-07", status: "Experimental", scope: "Tool behavior, not agent lift." },
    });
    expect(cost).toMatchObject({ id: "evaluation-002", facts: { status: "Experimental", scope: "Tool coverage, not billed spend." } });
    expect(churn.body).toMatch(/^CI Churn is meant/);
  });

  it("gives every section its own address and finds the follow-up", () => {
    expect(churn.sections).toHaveLength(6);
    expect(new Set(churn.sections.map((s) => s.id)).size).toBe(6);
    expect(churn.followUps.map((s) => s.id)).toEqual(["evaluation-001-december-8-follow-up-upstream-repair"]);
    for (const { line, text } of churn.sections) expect(churn.body.split("\n")[line - 1]).toBe(`### ${text}`);
  });

  it("puts a third report in its place", () => {
    const third = parseEvaluation("third", "## 003 · A question\n\n**Nova / December 8, 2026 · Experimental · One thing, not another.**\n\nBody.\n");
    expect(newestFirst([churn, third, cost]).map((e) => e.number)).toEqual(["003", "002", "001"]);
  });
});

describe("a report in another form", () => {
  it("keeps its heading and its first line as written", () => {
    const report = parseEvaluation("notes", "## Loose notes\n\n**Nova, some time in December**\n\n### A\n\n```\n### not a heading\n```\n\n### A\n");
    expect(report).toMatchObject({ id: "evaluation-loose-notes", number: "", question: "Loose notes", facts: undefined });
    expect(report.body).toMatch(/^\*\*Nova, some time/);
    expect(report.sections.map((s) => s.id)).toEqual(["evaluation-loose-notes-a", "evaluation-loose-notes-a-2"]);
  });

  it("must have a heading", () => {
    expect(() => parseEvaluation("empty", "No heading here.")).toThrow(/second-level heading/);
  });
});
