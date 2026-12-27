"use client";

import { Icon } from "@/components/Icon";
import { allContributors } from "@/lib/craft/contributors";
import { CraftDialog } from "./CraftDialog";
import { CraftIcon } from "./CraftIcon";
import { CraftTooltip } from "./CraftTooltip";

/** The guide. It opens from its button and never by itself. */
export function HowToPlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <CraftDialog open={open} onClose={onClose} title="Fuse two skills. Keep what hatches." closeLabel="Close the guide">
      <p className="t-lede">
        An <CraftTooltip as="b" className="isc-term" tip="A SKILL.md file of instructions that gives an agent one named ability you can use and check.">agent skill</CraftTooltip>{" "}
        is a packaged spec for one thing an AI agent can do. <code>/prompt</code>, <code>/code</code> and <code>/web</code> are skills. Here, each one is a piece you can combine.
      </p>
      <ol className="isc-steps">
        <li>
          <span className="isc-step-art" aria-hidden="true"><span className="isc-mini">🧠 /prompt</span></span>
          <span>Click a skill to drop it on the canvas.</span>
        </li>
        <li>
          <span className="isc-step-art is-pair" aria-hidden="true"><span className="isc-mini">🧠 /prompt</span><span className="isc-mini">⚙️ /code</span></span>
          <span>Drag one onto another to fuse them.</span>
        </li>
        <li>
          <span className="isc-step-art" aria-hidden="true"><CraftIcon name="star" /><CraftIcon name="star" /><CraftIcon name="star" /></span>
          <span>Find real skills to collect all {allContributors().length} builder cards.</span>
        </li>
      </ol>
      <button type="button" className="btn btn-primary" onClick={onClose} data-autofocus>Start crafting <Icon name="arrow" /></button>
    </CraftDialog>
  );
}
