import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { CraftIcon } from "./CraftIcon";
import { CraftTooltip } from "./CraftTooltip";

const WORDS: { word: string; meaning: ReactNode }[] = [
  {
    word: "Skill",
    meaning: <>A <CraftTooltip as="strong" className="isc-term" tip="Verbs dressed as nouns: an action the agent can take, a tool it can use or context it understands.">packaged capability spec</CraftTooltip>, written in a <code>SKILL.md</code> file, that gives an AI agent one named ability. <code>/prompt</code> and <code>/code</code> are skills. It is the atom of this game.</>,
  },
  { word: "Plugin", meaning: "The code package that delivers a skill." },
  { word: "Tool", meaning: "A function a skill can call and coordinate." },
  { word: "Workflow", meaning: "Several agent actions in sequence." },
  { word: "MCP", meaning: "The protocol that connects agents to APIs." },
];

/** What the marks on a piece mean, and the words around skills. */
export function CraftFaq() {
  return (
    <section className="isc-faq sheet field-paper" aria-labelledby="isc-faq-title" data-peg="paper">
      <div className="shell sheet-pad isc-faq-grid">
        <div>
          <h2 id="isc-faq-title" className="t-display-2">Is your fusion a real skill?</h2>
          <p className="t-lede">Look for the mark on the piece.</p>
          <dl className="isc-marks">
            <div>
              <dt><span className="isc-tag"><CraftIcon name="star" /> Canonical</span></dt>
              <dd>Yes. It is verified in the Gaia Skill Tree, and the piece links to its live spec.</dd>
            </div>
            <div>
              <dt><span className="isc-tag"><CraftIcon name="flask" /> Experimental</span></dt>
              <dd>Not yet. AI made the combination up, and you decide whether it deserves to exist.</dd>
            </div>
          </dl>
          <p className="isc-tree-note">The Gaia Skill Tree is the open registry of verified agent skills.</p>
          <a className="go out" href="https://gaiaskilltree.com" target="_blank" rel="noreferrer"><span>gaiaskilltree.com</span> <Icon name="out" /><span className="sr-only"> (opens in a new tab)</span></a>
        </div>
        <div>
          <h3 className="t-title">Five words people mix up</h3>
          <dl className="kv isc-words">
            {WORDS.map(({ word, meaning }) => [<dt key={word}>{word}</dt>, <dd key={`${word}-meaning`}>{meaning}</dd>])}
          </dl>
        </div>
      </div>
    </section>
  );
}
