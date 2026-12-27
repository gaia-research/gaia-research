"use client";

import { useEffect, useState } from "react";
import { CraftTooltip } from "./CraftTooltip";

const LAB = <><dt>Lab</dt><dd>002</dd></>;

/** The lab's title block, with the server's count of fusions once there is one. No number is ever made up. */
export function FusionCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const leaving = new AbortController();
    fetch("/labs/infinite-skill-craft/api/stats", { cache: "no-store", signal: leaving.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((stats: { count?: unknown } | null) => { if (typeof stats?.count === "number" && stats.count > 0) setCount(stats.count); })
      .catch(() => { /* no count, no row */ });
    return () => leaving.abort();
  }, []);

  if (!count) return <dl className="tblock isc-block anno">{LAB}</dl>;
  return (
    <CraftTooltip as="dl" className="tblock isc-block anno" tip="Fusions made by everyone who plays.">
      {LAB}
      <dt>Fusions crafted</dt><dd className="num">{count.toLocaleString("en-US")}</dd>
    </CraftTooltip>
  );
}
