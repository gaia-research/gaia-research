"use client";

import type { CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import { allContributors, contributorProfileUrl } from "@/lib/craft/contributors";
import { contributorHasListedSkill } from "@/lib/craft/named-index";
import { CraftDialog } from "./CraftDialog";
import { CraftIcon } from "./CraftIcon";
import type { Builders } from "./game";

const skills = (n: number) => `skill${n === 1 ? "" : "s"}`;

/** One star for a first skill, two from three skills, three from five. */
function Stars({ found }: { found: number }) {
  const label = `${found} ${skills(found)} found`;
  return (
    <span role="img" aria-label={label} title={label}>
      <CraftIcon name="star" />
      {found >= 3 && <CraftIcon name="star" />}
      {found >= 5 && <CraftIcon name="star" />}
    </span>
  );
}

/** The builder cards: found ones first, by how much was found, then the hidden ones, most prolific first. */
export function ContributorCollection({ open, onClose, builders }: { open: boolean; onClose: () => void; builders: Builders }) {
  const roster = allContributors();
  const found = roster
    .filter((c) => builders[c.handle])
    .map((c) => ({ ...c, found: Math.min(builders[c.handle].found, c.count) }))
    .sort((a, b) => b.found - a.found || b.count - a.count || a.handle.localeCompare(b.handle));
  const locked = roster.filter((c) => !builders[c.handle]);
  const percent = `${roster.length ? Math.round((found.length / roster.length) * 100) : 0}%`;

  return (
    <CraftDialog
      wide open={open} onClose={onClose} closeLabel="Close the builder collection"
      title={<><span className="num">{found.length}</span> of <span className="num">{roster.length}</span> builders found</>}
    >
      <p className="t-read">Every real skill has a builder behind it: a contributor to the Gaia Skill Tree. Fuse your way to one of their skills and their card is yours.</p>
      <div className="isc-progress">
        <div
          className="meter" data-tone="pink" role="progressbar" aria-valuemin={0} aria-valuemax={roster.length} aria-valuenow={found.length}
          aria-label={`${found.length} of ${roster.length} builders found`} style={{ "--v": percent } as CSSProperties}
        ><i /></div>
        <span className="num" aria-hidden="true">{percent}</span>
      </div>
      {found.length > 0 && (
        <ul className="isc-builders" aria-label="Builders found">
          {found.map((c) => (
            <li key={c.handle} className="isc-builder">
              <p className="isc-builder-top"><b>@{c.handle}</b><Stars found={c.found} /></p>
              <p><b className="num">{c.found}</b> of {c.count} {skills(c.count)} found</p>
              {contributorHasListedSkill(c.handle) && (
                <a className="go" href={contributorProfileUrl(c.handle)} target="_blank" rel="noreferrer"><span>See their work</span> <Icon name="out" /></a>
              )}
            </li>
          ))}
        </ul>
      )}
      {locked.length > 0 && (
        <>
          <h3 className="t-title isc-locked-note">Still hidden</h3>
          <ul className="isc-builders" aria-label="Builders still hidden">
            {locked.map((c) => (
              <li key={c.handle} className="isc-builder is-locked" aria-label={`Hidden builder with ${c.count} ${skills(c.count)} to find`}>
                <p className="isc-builder-top"><CraftIcon name="lock" /> <b>???</b></p>
                <p><b className="num">{c.count}</b> {skills(c.count)} to find</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </CraftDialog>
  );
}
