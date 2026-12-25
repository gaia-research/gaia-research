import Link from "next/link";
import type { ReactNode } from "react";
import "./labs.css";
import { GoLink } from "@/components/GoLink";
import { HoldMotion } from "@/components/HoldMotion";
import { Icon } from "@/components/Icon";
import { CraftDrawing, DietDrawing } from "@/components/labs/LabsDrawings";
import after from "@/content/reports/context-diet-lab-001/after.json";
import before from "@/content/reports/context-diet-lab-001/baseline.json";

export const metadata = {
  title: "Labs & Games",
  description:
    "Gaia Research labs — little browser toys for poking at agent capability. They run in your browser, with no login; benchmark claims are published separately after review.",
};

const cut = ((1 - after.totalChars / before.totalChars) * 100).toFixed(1);

type Lab = { id: string; name: string; tag: string; stamp: "act" | "wip"; href: string; action: string; drawing: ReactNode; what: ReactNode; outcome: string };

const LABS: readonly Lab[] = [
  {
    id: "lbx-craft",
    name: "Infinite Skill Craft",
    tag: "Live · Game",
    stamp: "act",
    href: "/labs/infinite-skill-craft",
    action: "Start crafting",
    drawing: <CraftDrawing />,
    what: "Drag two developer skills together and see what they fuse into. Then fuse the result with something it has no business meeting.",
    outcome: "you’ll have made a few skills that really exist in the Gaia Skill Tree and a few the game invented. Each one says which it is.",
  },
  {
    id: "lbx-diet",
    name: "Context Diet",
    tag: "Beta · Tool",
    stamp: "wip",
    href: "/labs/context-diet",
    action: "Weigh a file",
    drawing: <DietDrawing before={before.totalChars} after={after.totalChars} />,
    what: <>Paste an oversized <code>CLAUDE.md</code>, <code>AGENTS.md</code> or system prompt. In our own test the file above lost {cut}% of its length and none of its rules.</>,
    outcome: "you’ll know what your file weighs, which sections are heaviest, and roughly how much could go without dropping a rule.",
  },
];

export default function LabsIndexPage() {
  return (
    <main id="main" className="lbx" tabIndex={-1}>
      <section className="sheet field-blush" aria-labelledby="labs-title">
        <div className="shell lbx-top">
          <header className="lbx-head">
            <h1 id="labs-title" className="t-display-1">Please touch the <em className="hot">experiments.</em></h1>
            <div className="lbx-head-side">
              <p className="t-lede">One lab shows you what happens when skills combine. The other weighs the file your agent reads on every run.</p>
              <HoldMotion />
            </div>
          </header>

          <div className="lbx-pair">
            {LABS.map((lab) => (
              <article className="lbx-lab" key={lab.id} aria-labelledby={lab.id}>
                {lab.drawing}
                <div className="lbx-copy">
                  <div className="lbx-name"><h2 id={lab.id} className="t-display-3">{lab.name}</h2><span className="stamp" data-s={lab.stamp}>{lab.tag}</span></div>
                  <p className="t-read">{lab.what}</p>
                  <p className="lbx-after"><strong>After two minutes</strong> {lab.outcome}</p>
                  <Link className="btn btn-primary" href={lab.href}>{lab.action} <Icon name="arrow" /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sheet field-paper" aria-labelledby="labs-how">
        <div className="shell sheet-pad lbx-how">
          <div className="lbx-rules">
            <h2 id="labs-how" className="t-display-2">How the labs work.</h2>
            <dl>
              <div><dt>They run in your browser</dt><dd>No login and nothing to install. Open one and start.</dd></div>
              <div><dt>Your files stay with you</dt><dd>Text you paste into Context Diet is measured on your machine and never uploaded. If you pick a file from GitHub instead, our server reads that public repo for you. The game sends our server one thing: the names of the two skills you fused.</dd></div>
              <div><dt>You can take the skill home</dt><dd>Context Diet is also a skill your agent can run. It’s on the home page with the others the lab ships. <Link className="link" href="/#skills" prefetch={false}>See the skills</Link></dd></div>
            </dl>
          </div>
          <aside className="callout lbx-claim" aria-labelledby="labs-claim">
            <h3 id="labs-claim" className="t-display-3">A lab result is not a benchmark.</h3>
            <p>Playing with something tells you what it does, not whether it beats anything. When a lab leads to a comparative claim, the claim goes on the research ledger, and only after review.</p>
            <Link className="btn btn-ink" href="/research" prefetch={false}>Open the ledger <Icon name="arrow" /></Link>
          </aside>
        </div>

        <div className="shell lbx-internal">
          <article aria-labelledby="lbx-supabase">
            <div className="lbx-name"><h2 id="lbx-supabase" className="t-title">Supabase Hub</h2><span className="stamp">Dev · Dashboard</span></div>
            <p className="t-read">This one is an internal tool that happens to be public. We use it to inspect the lab’s database: its schemas, triggers and row-level security policies, with a live health check. You’re welcome to look around.</p>
            <GoLink href="/labs/supabase">Inspect the schemas</GoLink>
          </article>
        </div>
      </section>
    </main>
  );
}
