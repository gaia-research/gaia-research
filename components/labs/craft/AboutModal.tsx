"use client";

import { CraftDialog } from "./CraftDialog";

/** Credits. The attribution to Neal Agarwal and the takedown promise come first and must stay. */
export function AboutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <CraftDialog open={open} onClose={onClose} title="Credit where it’s due" closeLabel="Close the credits">
      <div className="callout isc-credit" role="note" aria-label="Attribution">
        <p><strong>Inspired by Infinite Craft by Neal Agarwal.</strong> Drag two things together, see what appears, wonder what comes next: that idea is Neal’s. This is a homage, not a fork, and every line of code here is original.</p>
        <p>Haven’t played the original? Play it first: <a className="link" href="https://neal.fun/infinite-craft/" target="_blank" rel="noreferrer">neal.fun/infinite-craft</a>. We’ll wait.</p>
        <p>If Neal ever asks us to take this down, it comes down the same day. No questions, no drama.</p>
      </div>
      <dl className="kv isc-kv">
        <dt>What we changed</dt>
        <dd>The pieces are AI agent skills, the packaged capabilities recorded in the <a className="link" href="https://gaiaskilltree.com" target="_blank" rel="noreferrer">Gaia Skill Tree</a>.</dd>
        <dt>Who wrote the real ones</dt>
        <dd>The Skill Tree’s contributors. A canonical result links to the spec its author wrote, and you can use it in your own agent stack.</dd>
        <dt>What isn’t real yet</dt>
        <dd>Experimental results. They are the frontier, and you judge whether they belong.</dd>
        <dt>Who built the lab</dt>
        <dd>The Gaia Research team, with curiosity and an unhealthy love of skill taxonomies. Milim Nova approves.</dd>
      </dl>
      <p className="t-note">We made it because it’s fun. We credit Neal because it’s right.</p>
    </CraftDialog>
  );
}
