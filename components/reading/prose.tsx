import Link from "next/link";
import { isFile } from "@/components/reading/report-links";
import { Children, isValidElement, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Icon, type IconName } from "@/components/Icon";
import { ScrollFrame } from "@/components/reading/ScrollFrame";

export function plainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? plainText(node.props.children) : "";
}

const GLYPHS: Record<string, IconName> = { "→": "arrow", "↗": "out", "↓": "down" };

/** An arrow typed at the end of a link is drawn instead. */
function drawArrow(children: ReactNode): ReactNode {
  const parts = Children.toArray(children);
  const last = parts.at(-1);
  const typed = typeof last === "string" ? last.match(/^(.*?)\s*([→↗↓])\s*$/) : null;
  if (!typed) return children;
  return <>{parts.slice(0, -1)}{typed[1]} <span className="arrow-icon"><Icon name={GLYPHS[typed[2]]} /></span></>;
}

type WithNode<T extends "a" | "pre" | "table"> = ComponentPropsWithoutRef<T> & { node?: unknown };

export function ProseLink({ node: _node, href = "", children, ...rest }: WithNode<"a">) {
  const label = drawArrow(children);
  return href.startsWith("/") && !isFile(href)
    ? <Link href={href} prefetch={false} {...rest}>{label}</Link>
    : <a href={href} {...rest}>{label}</a>;
}

/** Code on paper, with its language and a copy button. Box characters need a face that has them. */
export function CodeBlock({ node: _node, children, className, label, ...rest }: WithNode<"pre"> & { label?: string }) {
  const code = Children.toArray(children).find((c) => isValidElement<{ className?: string }>(c));
  const language = isValidElement<{ className?: string }>(code) ? code.props.className?.match(/language-([\w-]+)/)?.[1] : undefined;
  const drawn = /[\u2500-\u257F\u2190-\u21FF]/.test(plainText(children));
  return (
    <div className="code-block">
      <div className="code-block-head"><span>{label ?? language ?? "text"}</span><CopyButton /></div>
      <pre className={[className, drawn && "is-diagram"].filter(Boolean).join(" ") || undefined} tabIndex={0} {...rest}>{children}</pre>
    </div>
  );
}

export function ProseTable({ node: _node, ...rest }: WithNode<"table">) {
  return <ScrollFrame className="table-scroll" label="Table, scrolls sideways on small screens" always><table {...rest} /></ScrollFrame>;
}

export const proseComponents = { a: ProseLink, pre: CodeBlock, table: ProseTable };
