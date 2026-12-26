import type { ReactNode } from "react";
import { GoIcon } from "@/components/Icon";
import { EntryLink } from "@/components/research/EntryLink";

/** A way forward: words, then an arrow that points where they lead. */
export function GoLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <EntryLink className="go" href={href}>
      <span>{children}</span> <GoIcon href={href} />
      {/^https?:/.test(href) && <span className="sr-only"> (opens in a new tab)</span>}
    </EntryLink>
  );
}
