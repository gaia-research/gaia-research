import Link from "next/link";
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import Markdown, { type Options } from "react-markdown";
import { CodeBlock, plainText, ProseLink, proseComponents, ProseTable } from "./prose";
import { addCitation, addSection, ledgerEntry, rehypeReading, type Collected } from "./rehype-reading";

type AnyElement = ReactElement<{ children?: ReactNode; id?: string; href?: string; className?: string; [key: string]: unknown }>;

/** What one family of sheets adds to the shared rendering. */
export type BodyExtras = Pick<Options, "rehypePlugins" | "components">;

/**
 * Renders the body of a sheet and reads it as it goes, so that the margin rail
 * can list its sections and receipts on the server.
 *
 * Pages hand their <Markdown> over as children, and it stays in the page's own
 * element tree (lib/blog/currency-safe-remark-plugins.test.ts looks for it there).
 */
export function prepareBody(children: ReactNode, extra: BodyExtras = {}): Collected & { content: ReactNode } {
  const found: Collected = { sections: [], citations: [] };

  const visit = (node: ReactNode): ReactNode => {
    if (Array.isArray(node)) return Children.map(node, visit);
    if (!isValidElement(node)) return node;
    const el = node as AnyElement;

    if (el.type === Markdown) {
      const props = el.props as Options;
      return Markdown({
        ...props,
        rehypePlugins: [...(props.rehypePlugins ?? []), [rehypeReading, found], ...(extra.rehypePlugins ?? [])],
        components: { ...proseComponents, ...extra.components, ...props.components },
      });
    }
    if (el.type === "table") return <ProseTable key={el.key} {...el.props} />;
    if (el.type === "pre") return <CodeBlock key={el.key} {...el.props} />;
    if (el.type === "h2") return cloneElement(el, { id: addSection(found, plainText(el.props.children).trim(), el.props.id) });
    if ((el.type === "a" || el.type === Link) && el.props.href) {
      const entry = ledgerEntry(el.props.href);
      if (!entry) return el.type === "a" ? <ProseLink key={el.key} {...el.props} /> : el;
      addCitation(found, entry);
      return <ProseLink key={el.key} {...el.props} className={`${el.props.className ?? ""} cites-ledger`.trim()} {...{ "data-ledger": entry.status.toLowerCase() }} />;
    }
    // Components of the page's own stay closed; plain markup is walked.
    return typeof el.type === "string" || !el.type || String(el.type) === "Symbol(react.fragment)"
      ? cloneElement(el, undefined, visit(el.props.children))
      : el;
  };

  const content = visit(children);
  return { content, ...found };
}

/** Sends a paragraph that holds only "[[NAME]]" to the figure of that name. */
export function figures(byToken: Record<string, ReactNode>): NonNullable<Options["components"]> {
  return {
    p({ node: _node, children, ...props }) {
      const token = plainText(children).trim().match(/^\[\[(\w+)\]\]$/)?.[1];
      return token && token in byToken ? <>{byToken[token]}</> : <p {...props}>{children}</p>;
    },
  };
}
