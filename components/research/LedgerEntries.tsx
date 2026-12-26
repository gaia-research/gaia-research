import Link from "next/link";
import novaFace from "@/assets/brand/exports/nova-avatar/nova-avatar-256.webp";
import { GoIcon } from "@/components/Icon";
import { Stamp } from "@/components/Stamp";
import { EntryLink } from "@/components/research/EntryLink";
import { CHILDREN, noun, statusName, type LedgerItem } from "@/components/research/ledger";
import { compactByline } from "@/lib/byline";

function TypeLine({ item }: { item: LedgerItem }) {
  return <p className="rx-type">{item.pinned ? `Pinned · ${item.kind.toLowerCase()}` : item.kind}{item.leads && ` · ${item.leads}`}</p>;
}

/** "Learn more" alone says nothing out of context, so the title rides along for screen readers. */
function ActionLink({ item }: { item: LedgerItem }) {
  return <EntryLink className="go" href={item.href}><span>{item.action}</span><span className="sr-only">: {item.title}</span> <GoIcon href={item.href} /></EntryLink>;
}

export function PinnedNote({ item }: { item: LedgerItem }) {
  return (
    <article className="slip field-check rx-pin" aria-labelledby="rx-pin-title">
      <img className="rx-pin-face" src={novaFace.src} width={256} height={256} alt="" decoding="async" />
      <div className="rx-pin-copy">
        <h2 className="rx-title" id="rx-pin-title"><EntryLink href={item.href}>{item.title}</EntryLink></h2>
        <p className="rx-pin-by">{compactByline("Nova")}</p>
        <p className="rx-note">{item.description}</p>
      </div>
      <div className="rx-pin-side">
        <Stamp status={item.status} />
        <TypeLine item={item} />
        <ActionLink item={item} />
      </div>
    </article>
  );
}

function Row({ item }: { item: LedgerItem }) {
  const children = CHILDREN[item.href];
  return (
    <li className="rx-row">
      <div className="rx-row-id">
        <h3 className="rx-title"><EntryLink href={item.href}>{item.title}</EntryLink></h3>
        <TypeLine item={item} />
      </div>
      <p className="rx-note">{item.description}</p>
      <ActionLink item={item} />
      {children && (
        <ul className="rx-children" aria-label={`Filed under ${item.title}`}>
          {children.map(({ href, label }) => <li key={href}><Link className="link" href={href} prefetch={false}>{label}</Link></li>)}
        </ul>
      )}
    </li>
  );
}

/** The entries under one stamp. Pinned ones are counted here and shown above. */
export function StatusGroup({ status, items }: { status: string; items: readonly LedgerItem[] }) {
  const rows = items.filter((item) => !item.pinned);
  if (rows.length === 0) return null;
  const pinned = items.length - rows.length;
  const id = `rx-group-${status}`;
  return (
    <section className="rx-group" data-s={status.toLowerCase()} aria-labelledby={id}>
      <h2 className="rx-group-head" id={id}>
        <Stamp status={status} /> <span className="num">{items.length} {statusName(status)} {noun(items.length)}{pinned > 0 && `, ${pinned} pinned above`}</span>
      </h2>
      <ul className="rx-rows" role="list">{rows.map((item) => <Row key={item.href} item={item} />)}</ul>
    </section>
  );
}
