"use client";

import { usePathname } from "next/navigation";

/** The address a lost visitor asked for. */
export function AskedPath() {
  return <p className="nf-path"><span className="sr-only">Address asked for: </span><code suppressHydrationWarning>{usePathname()}</code></p>;
}
