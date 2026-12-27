"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Where the companion stands.
 *
 * On a tool, a game or a page that uses the whole sheet she starts docked, and
 * on a phone she starts docked everywhere but home, so she never covers a
 * control or a line of evidence. Her own minimise and restore do the work. A
 * real press on her controls is the reader's choice, and ends this management.
 */
const DOCKED = new Set([
  "/labs/context-diet", "/labs/infinite-skill-craft", "/labs/supabase",
  "/research/hh-benchmark/claims", "/research/orchestration-guide", "/research/agent-playbook", "/research/context-compaction-phase-2",
]);
const shouldDock = (path: string) => DOCKED.has(path) || (path !== "/" && window.matchMedia("(max-width: 700px)").matches);

const flag = (key: string) => ({
  get: () => { try { return localStorage.getItem(key) === "1"; } catch { return false; } },
  set: (on: boolean) => { try { if (on) localStorage.setItem(key, "1"); else localStorage.removeItem(key); } catch { /* private mode */ } },
});
const autoDocked = flag("gaia:pet-auto-docked");
const calledOut = flag("gaia:pet-called-out");

export function CompanionShell() {
  const path = (usePathname() ?? "/").replace(/(.)\/$/, "$1");

  // Her first bubble waits for the first scroll.
  useEffect(() => {
    const mark = () => { document.documentElement.dataset.atTop = String(window.scrollY < 160); };
    mark();
    window.addEventListener("scroll", mark, { passive: true });
    return () => window.removeEventListener("scroll", mark);
  }, []);

  useEffect(() => {
    const settle = () => {
      const pet = document.querySelector<HTMLElement>(".gaia-web-pet");
      if (!pet) return false;
      const docked = pet.dataset.minimized === "true";
      if (shouldDock(path)) {
        if (!docked && !calledOut.get()) { pet.querySelector<HTMLElement>(".gaia-web-pet__toggle")?.click(); autoDocked.set(true); }
      } else if (docked && autoDocked.get()) {
        pet.querySelector<HTMLElement>(".gaia-web-pet__mini")?.click();
        autoDocked.set(false);
      }
      return true;
    };
    // She builds herself after mounting, so wait until she exists.
    let tries = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const attempt = () => { if (!settle() && ++tries < 60) timer = setTimeout(attempt, 150); };
    attempt();

    const choose = (out: boolean) => { autoDocked.set(false); calledOut.set(out && shouldDock(path)); };
    const onClick = (e: MouseEvent) => {
      if (!e.isTrusted || !(e.target instanceof Element)) return;
      if (e.target.closest(".gaia-web-pet__mini")) choose(true);
      else if (e.target.closest(".gaia-web-pet__toggle")) choose(false);
    };
    // A mouse press on the docked portrait is answered by her engine (lib/pet-sprite.js).
    const onRestored = () => choose(true);
    document.addEventListener("click", onClick, true);
    window.addEventListener("milim-pet:called-out", onRestored);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("milim-pet:called-out", onRestored);
    };
  }, [path]);

  return null;
}
