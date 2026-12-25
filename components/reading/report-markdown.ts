/** A report without its title, which the frame prints, and without whole-line notes to the linter. */
export function reportBody(markdown: string): string {
  return markdown
    .split("\n")
    .filter((line) => !line.startsWith("# ") && !line.trim().startsWith("<!--"))
    .join("\n")
    .trim();
}
