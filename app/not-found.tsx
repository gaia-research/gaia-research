import type { Metadata } from "next";
import Link from "next/link";
import "./not-found.css";
import { AskedPath } from "@/components/chrome/AskedPath";
import { Icon } from "@/components/Icon";
import { Pegs } from "@/components/Pegs";

export const metadata: Metadata = { title: "Page not found" };

const WAYS = [
  { href: "/research", label: "Open the ledger" },
  { href: "/blog", label: "Read the blog" },
  { href: "/labs", label: "Visit the labs" },
  { href: "/", label: "Go home" },
];

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1}>
      <section className="nf sheet sheet-pad field-paper" aria-labelledby="nf-title">
        <div className="shell nf-shell">
          <Pegs />
          <h1 id="nf-title" className="t-display-2">No sheet on these pegs.</h1>
          <AskedPath />
          <p className="t-lede">The address may be old or mistyped, and one of these will get you back to work.</p>
          <nav aria-label="Ways back" className="nf-nav">
            <ul className="nf-ways">
              {WAYS.map(({ href, label }) => <li key={href}><Link className="go" href={href}><span>{label}</span> <Icon name="arrow" /></Link></li>)}
            </ul>
          </nav>
        </div>
      </section>
    </main>
  );
}
