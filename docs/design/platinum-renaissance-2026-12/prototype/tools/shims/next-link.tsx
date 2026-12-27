// next/link without Next: a plain anchor. The prototype's router intercepts
// clicks on root-absolute hrefs, so production paths keep working.
import type { AnchorHTMLAttributes, ReactNode } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string | { pathname?: string; hash?: string };
  prefetch?: boolean | null;
  replace?: boolean;
  scroll?: boolean;
  children?: ReactNode;
};

export default function Link({ href, prefetch: _p, replace: _r, scroll: _s, children, ...rest }: Props) {
  const url = typeof href === "string" ? href : `${href.pathname ?? ""}${href.hash ?? ""}`;
  return (
    <a href={url} {...rest}>
      {children}
    </a>
  );
}
