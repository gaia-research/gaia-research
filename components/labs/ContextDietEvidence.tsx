// The Lab 001 record, drawn. Every number comes from the recorded run's JSON; only
// layout ratios are worked out here. Server component.

import type { CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import after from "@/content/reports/context-diet-lab-001/after.json";
import bakeoff from "@/content/reports/context-diet-lab-001/bakeoff.json";
import baseline from "@/content/reports/context-diet-lab-001/baseline.json";

const num = (n: number) => n.toLocaleString("en-US");

// The bars share one scale: the file before its diet fills the track.
const pct = (chars: number) => `${((chars / baseline.totalChars) * 100).toFixed(1)}%`;

// Strategy bars scale to a round ceiling above the winner, which would read as
// "maxed out" rather than "best of four" if it filled the track.
const BAKEOFF_MAX = 50;

const saved = baseline.totalChars - after.totalChars;
const strategies = [...bakeoff.comparison].sort((a, b) => b.reductionPct - a.reductionPct);

export function ContextDietEvidence() {
  return (
    <>
      <figure className="cdl-fig">
        <figcaption>
          <h3 className="t-title">{`The winner cut ${num(saved)} characters`}</h3>
          <p className="t-read">That is <strong>{pct(saved)}</strong>{` of the original Lab 001 file, enough to bring it under a ${num(baseline.limit)}-character limit. The limit belonged to this run. You don’t need one to use Context Diet.`}</p>
        </figcaption>
        <div>
          <div
            className="cdl-bars"
            style={{ "--limit": pct(baseline.limit) } as CSSProperties}
            role="img"
            aria-label={`Before, ${num(baseline.totalChars)} characters, over the ${num(baseline.limit)} limit; after the diet ${num(after.totalChars)} characters, ${num(after.headroom)} under the limit.`}
          >
            <p className="cdl-bars-limit"><span className="num">{`Limit ${num(baseline.limit)}`}</span></p>
            <div className="cdl-bar">
              <p className="num"><b>Before</b> <strong>{num(baseline.totalChars)}</strong>{` characters, about ${num(baseline.approxTokens)} tokens`}</p>
              <span className="cdl-bar-track"><i style={{ width: pct(baseline.limit) }} /><i className="is-over" style={{ width: pct(baseline.overBy) }} /></span>
              <p className="cdl-bar-tag num" data-over="">{`+${num(baseline.overBy)} over`}</p>
            </div>
            <div className="cdl-bar">
              <p className="num"><b>After</b> <strong>{num(after.totalChars)}</strong>{` characters, about ${num(after.approxTokens)} tokens`}</p>
              <span className="cdl-bar-track"><i style={{ width: pct(after.totalChars) }} /></span>
              <p className="cdl-bar-tag num" style={{ "--from": `min(${pct(after.totalChars)}, 100% - 8rem)` } as CSSProperties}>{`${num(after.headroom)} headroom`}</p>
            </div>
          </div>
          <p className="cdl-foot">{`The winning strategy, ${bakeoff.winner.title}, moved detail into ${bakeoff.winner.newFileCount} linked files and took the file from ${baseline.sectionCount} sections to ${after.sectionCount}.`}</p>
        </div>
      </figure>

      <figure className="cdl-fig">
        <figcaption>
          <h3 className="t-title">Four strategies, not one rule lost</h3>
          <p className="t-read">Every one was verified <strong>100% faithful</strong>{` to the file’s ${bakeoff.inventory.realRules} rules, so the contest was only about size. Today’s skill also accepts “no change” as an answer, and it keeps compacting rules apart from retiring them, which needs the owner’s approval.`}</p>
          <p className="cdl-foot">{`The limit was ${num(baseline.limit)} characters. The target was ${num(bakeoff.target)}, to leave some headroom.`}</p>
        </figcaption>
        <table className="sheet-table cdl-bake">
          <thead className="sr-only"><tr><th scope="col">Strategy</th><th scope="col">Reduction %</th><th scope="col">Chars</th><th scope="col">Faithful</th><th scope="col">Limit</th></tr></thead>
          <tbody>
            {strategies.map((c) => {
              const win = c.key === bakeoff.winnerKey;
              return (
                <tr key={c.key} className={win ? "is-win" : undefined}>
                  <th scope="row">{win ? `${c.title} ` : c.title}{win && <span className="stamp" data-s="vrf">winner</span>}</th>
                  <td className="cdl-bake-pct">
                    <b className="num">{`${c.reductionPct}%`}</b>
                    <span className="meter" data-tone="ink" aria-hidden="true"><i style={{ "--v": `${(c.reductionPct / BAKEOFF_MAX) * 100}%` } as CSSProperties} /></span>
                  </td>
                  <td>{`${num(c.charCount)} characters`}</td>
                  <td><span className="cdl-faith"><Icon name="check" />{` ${c.faithfulness}% faithful`}</span></td>
                  <td>{c.underTarget ? "under target" : "under limit"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </figure>
    </>
  );
}
