import type { Element } from "hast";
import { Children, isValidElement, type ComponentPropsWithoutRef } from "react";
import { plainText, ProseLink } from "./prose";
import { isFile } from "./report-links";
import { byTag } from "./report-rehype";
import { CodeFrame, WideFrame } from "./report-scroll";

type WithNode<T extends "a" | "pre" | "table"> = ComponentPropsWithoutRef<T> & { node?: Element };

function BodyLink({ node: _node, href = "", ...rest }: WithNode<"a">) {
  return isFile(href) ? <a href={href} {...rest} /> : <ProseLink href={href} {...rest} />;
}

function BodyTable({ node, ...rest }: WithNode<"table">) {
  return (
    <WideFrame label="Table, scrolls sideways where it is wider than the page" scrollerClass="table-scroll" holdFirstColumn={!!node && byTag(node, "th").length >= 3}>
      <table {...rest} />
    </WideFrame>
  );
}

/** "Figure 2. Causal graph …" on the first line of a figure drawn in text, and the empty lines after it. */
const CAPTION = /^(Figure \d+\. .+)\n(?:[ \t]*\n)*/;

function BodyCode({ children }: WithNode<"pre">) {
  const code = Children.toArray(children).find((child) => isValidElement<{ className?: string }>(child));
  const language = isValidElement<{ className?: string }>(code) ? code.props.className?.match(/language-([\w-]+)/)?.[1] : undefined;
  const text = plainText(children);
  const caption = text.match(CAPTION);
  return (
    <CodeFrame
      label={caption?.[1] ?? language ?? (text.startsWith("$ ") ? "Transcript" : "text")}
      className={[caption && "rpt-textfig", /[─│├└┼]/.test(text) && "rpt-boxart"].filter(Boolean).join(" ")}
      preClass={/[\u2500-\u257F\u2190-\u21FF]/.test(text) ? "is-diagram" : undefined}
    >
      {caption ? <code>{text.slice(caption[0].length)}</code> : children}
    </CodeFrame>
  );
}

export const reportComponents = { a: BodyLink, pre: BodyCode, table: BodyTable };
