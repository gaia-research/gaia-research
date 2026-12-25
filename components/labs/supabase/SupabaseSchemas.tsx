"use client";

import { Fragment, useRef, useState, type ReactNode } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Icon } from "@/components/Icon";
import { statusWord } from "@/components/Stamp";
import { announce } from "@/lib/announce";
import { SCHEMAS, type SchemaSpec } from "./schemas";

/** A long identifier or path may wrap after an underscore or a slash, never inside a word. */
function breakable(name: string): ReactNode {
  return name.split(/(?<=[_/])/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>);
}

export function SupabaseSchemas() {
  const [activeId, setActiveId] = useState(SCHEMAS[0].id);
  const inspector = useRef<HTMLElement>(null);
  const active = SCHEMAS.find((s) => s.id === activeId) ?? SCHEMAS[0];

  function inspect(schema: SchemaSpec) {
    setActiveId(schema.id);
    announce(`Showing ${schema.title}`);
    // On a phone the details start below the whole list, so bring them up.
    if (window.matchMedia("(max-width: 760px)").matches) inspector.current?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <div className="table-scroll" tabIndex={0} role="region" aria-labelledby="sbl-sampler-title">
        <table className="sheet-table sbl-table sbl-master">
          <thead><tr><th scope="col">Schema</th><th scope="col">Status</th><th scope="col">Category</th><th scope="col">Auth mode</th><th scope="col">Migration source</th></tr></thead>
          <tbody>
            {SCHEMAS.map((s) => (
              // The whole row answers a click; the button in it is the keyboard's way in.
              <tr key={s.id} data-on={s.id === active.id} onClick={(event) => {
                  // A press that ends a text selection chooses nothing, unless it is on the button itself.
                  const onButton = (event.target as Element).closest("button");
                  if (onButton || !window.getSelection()?.toString()) inspect(s);
                }}>
                <th scope="row"><button type="button" className="sbl-pick" aria-controls="sbl-inspector" aria-pressed={s.id === active.id}><code>{breakable(s.title)}</code><Icon name="arrow" /></button></th>
                <td><SchemaStamp schema={s} /></td>
                <td>{s.category}</td>
                <td><code>{`auth: '${s.authMode}'`}</code></td>
                <td><code>{breakable(s.migrationFile)}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <article ref={inspector} id="sbl-inspector" className="sbl-inspector" aria-labelledby="sbl-inspector-title" data-enabled={active.enabled}>
        <Inspector key={active.id} schema={active} />
      </article>
    </>
  );
}

/** The key alone, as everywhere. Live or planned is in its tooltip, its spoken name and the details. */
function SchemaStamp({ schema }: { schema: SchemaSpec }) {
  const says = `${statusWord(schema.status)}, ${schema.enabled ? "live" : "planned"}`;
  return <span className="stamp" data-s={schema.status.toLowerCase()} title={says}><b aria-hidden="true">{schema.status}</b> <span className="sr-only">{says}</span></span>;
}

function Inspector({ schema: s }: { schema: SchemaSpec }) {
  return (
    <>
      <header className="sbl-inspector-head">
        <div>
          <h3 id="sbl-inspector-title" className="t-display-3">{breakable(s.title)}</h3>
          <p className="t-read">{s.description}</p>
        </div>
        <div className="sbl-inspector-side">
          <span className="stamp" data-s={s.status.toLowerCase()}>{s.statusText.charAt(0) + s.statusText.slice(1).toLowerCase()}</span>
          <dl className="tblock"><dt>Needs</dt><dd><code>{`auth: '${s.authMode}'`}</code></dd></dl>
        </div>
      </header>

      <h4 id="sbl-cols" className="sbl-h4">Columns</h4>
      <DetailTable labelledBy="sbl-cols" head={["Name", "Type", "Constraints", "What it holds"]}>
        {s.columns.map((c) => <tr key={c.name}><th scope="row"><code>{c.name}</code></th><td><code className="is-type">{c.type}</code></td><td><code>{c.constraints}</code></td><td>{c.description}</td></tr>)}
      </DetailTable>

      <h4 id="sbl-rls" className="sbl-h4">Row-level security policies</h4>
      <DetailTable labelledBy="sbl-rls" head={["Policy", "Action", "Role", "Definition"]}>
        {s.rlsPolicies.map((p) => <tr key={p.name}><th scope="row">{breakable(p.name)}</th><td><code className="is-type">{p.action}</code></td><td><code>{p.role}</code></td><td><code>{p.definition}</code></td></tr>)}
      </DetailTable>

      <div className="sbl-code">
        <Code id="sbl-sql" title="SQL that creates it" name={breakable(s.migrationFile)} code={s.sql} kind="sql" copyLabel={`Copy the SQL for ${s.title}`} />
        <Code id="sbl-ts" title="Using it from code" name="TypeScript" code={s.tsSnippet} kind="snippet" copyLabel={`Copy the snippet for ${s.title}`} />
      </div>
      <a className="go sbl-back" href="#sbl-sampler"><span>Back to the list</span></a>
    </>
  );
}

function DetailTable({ labelledBy, head, children }: { labelledBy: string; head: string[]; children: ReactNode }) {
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-labelledby={labelledBy}>
      <table className="sheet-table sbl-table" aria-labelledby={labelledBy}>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

/** Code with a copy button. On a phone it shows its first lines until it is opened. */
function Code({ id, title, name, code, kind, copyLabel }: { id: string; title: string; name: ReactNode; code: string; kind: "sql" | "snippet"; copyLabel: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <h4 id={id} className="sbl-h4">{title}</h4>
      <div className="code-block" data-open={open}>
        <div className="code-block-head"><code>{name}</code><CopyButton text={code} aria-label={copyLabel} data-kind={kind} /></div>
        <pre id={`${id}-code`} tabIndex={0} role="region" aria-labelledby={id}><code>{code}</code></pre>
        <button type="button" className="sbl-more" aria-expanded={open} aria-controls={`${id}-code`} onClick={() => setOpen(!open)}>
          {open ? "Show fewer lines" : `Show all ${code.split("\n").length} lines`}
        </button>
      </div>
    </div>
  );
}
