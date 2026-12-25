import type { ReactNode } from "react";
import type { Collected } from "./rehype-reading";
import { Rail } from "./Rail";
import "katex/dist/katex.min.css";
import "@/app/styles/carried.css";
import "@/app/styles/read.css";

/** The page every article and report is laid on. */
export function Sheet({ name, kind, className, ownNav, hasRail, above, children }: {
  /** The route, for rules that belong to one page: "blog/the-right-to-ship". */
  name: string;
  kind: "post" | "report";
  className?: string;
  /** The page brings its own contents list, and uses the whole width. */
  ownNav?: boolean;
  hasRail?: boolean;
  /** Full-width, over the sheet: a status strip. */
  above?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main id="main" tabIndex={-1}>
      <div className="read field-paper">
        <div className="reading read-root">
          {above}
          <div
            className={["sheet-main is-registering", className].filter(Boolean).join(" ")}
            data-kind={kind} data-key={name} data-rail={ownNav ? "no" : "yes"} data-rail-built={hasRail || undefined}
          >
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}

/** The rail is worth its column from three sections up, or for a single receipt. */
export const railFor = ({ sections, citations }: Collected): ReactNode =>
  sections.length < 3 && !citations.length ? null : (
    <Rail
      sections={sections.length < 3 ? [] : sections}
      receipts={citations.map((c) => ({ href: c.href, status: c.status, scope: c.scope, name: c.shortName ?? c.title, action: c.action }))}
    />
  );
