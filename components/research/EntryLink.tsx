import Link from "next/link";
import type { ReactNode } from "react";

/** A link whose address comes from data: another site opens in a new tab, this one navigates in place. */
export function EntryLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return /^https?:/.test(href)
    ? <a className={className} href={href} target="_blank" rel="noreferrer">{children}</a>
    : <Link className={className} href={href} prefetch={false}>{children}</Link>;
}
