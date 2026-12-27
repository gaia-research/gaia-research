// Infinite Skill Craft — /labs/infinite-skill-craft (Lab 002)
// A drag-and-drop skill-fusion sandbox. Homage to Neal Agarwal's Infinite Craft
// (https://neal.fun/infinite-craft/) — an original implementation, NOT a fork.
import { Icon } from "@/components/Icon";
import { CraftCanvas } from "@/components/labs/craft/CraftCanvas";
import { CraftFaq } from "@/components/labs/craft/CraftFaq";
import "./craft.css";

export const metadata = {
  title: "Infinite Skill Craft — Lab 002",
  description:
    "Drop dev skills on a free-floating canvas, drag two together, and watch what falls out. A fusion sandbox where /prompt meets /code — canonical unlocks link straight into the Gaia Skill Tree, experiments stay playable, and the occasional curse keeps things honest, boss.",
};

export default function InfiniteSkillCraftPage() {
  return (
    <main id="main" tabIndex={-1}>
      <CraftCanvas>
        {/* Printed on the canvas sheet; it steps back once pieces are down. */}
        <header className="isc-print">
          <h1 className="isc-title">Infinite <span>Skill Craft</span></h1>
          <p className="isc-sub">
            <span className="isc-sub-line">Fuse two skills. See what <em className="hot">hatches</em>. </span>
            <a className="link" href="https://neal.fun/infinite-craft/" target="_blank" rel="noreferrer">A homage to Neal Agarwal’s Infinite Craft <Icon name="out" /></a>
          </p>
        </header>
      </CraftCanvas>
      <CraftFaq />
    </main>
  );
}
