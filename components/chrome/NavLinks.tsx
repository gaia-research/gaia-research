"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/Icon";

const ITEMS = [
  { href: "/research", label: "Research" },
  { href: "/blog", label: "Blog" },
  { href: "/labs", label: "Labs" },
  { href: "/about", label: "About" },
];

function Items() {
  const section = "/" + (usePathname() ?? "/").split("/")[1];
  return ITEMS.map(({ href, label }) => (
    <Link key={href} href={href} aria-current={href === section ? "page" : undefined}>{label}</Link>
  ));
}

export function NavLinks() {
  return <div className="nav-links"><Items /></div>;
}

/** The menu on narrow windows. It closes on navigation, on Escape and on a press outside it. */
export function NavMenu() {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  useEffect(() => { ref.current?.removeAttribute("open"); }, [pathname]);
  useEffect(() => {
    const close = (e: Event) => {
      const menu = ref.current;
      if (!menu?.open) return;
      if (e instanceof KeyboardEvent) {
        if (e.key !== "Escape") return;
        menu.querySelector("summary")?.focus();
      } else if (menu.contains(e.target as Node)) return;
      menu.open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, []);

  return (
    <details className="nav-menu" ref={ref}>
      <summary>Menu</summary>
      <div className="nav-menu-panel" onClick={(e) => { if ((e.target as Element).closest("a")) ref.current?.removeAttribute("open"); }}>
        <Items />
        <a href="https://github.com/gaia-research" target="_blank" rel="noreferrer">GitHub <Icon name="out" /></a>
      </div>
    </details>
  );
}
