import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Pegs } from "@/components/Pegs";
import { LightSwitch } from "@/components/chrome/LightSwitch";
import { NavLinks, NavMenu } from "@/components/chrome/NavLinks";

const TREE = "https://gaiaskilltree.com";
const HEAVEN = "https://gaia-research.github.io/gaia-skill-heaven/";
const GITHUB = "https://github.com/gaia-research";
const LOGO = "/assets/brand/gaia-slime-logo.png";

/** The peg bar. Its three pegs are the three names, and this site is the centre pin. */
export function SiteHeader() {
  return (
    <header className="pegbar" id="top">
      <a className="skip" href="#main">Skip to content</a>
      <nav className="pegbar-strip" aria-label="The Gaia system">
        <a className="eco-peg" data-site="tree" href={TREE} target="_blank" rel="noreferrer"><i aria-hidden="true" /><span><b>Skill Tree</b><small>the record</small></span><Icon name="out" /></a>
        <Link className="eco-peg" data-site="research" href="/" aria-current="true"><i aria-hidden="true" /><span><b>Research</b><small>the lab</small></span></Link>
        <a className="eco-peg" data-site="heaven" href={HEAVEN} target="_blank" rel="noreferrer"><i aria-hidden="true" /><span><b>Skill Heaven</b><small>the runtime</small></span><Icon name="out" /></a>
      </nav>
      <nav className="pegbar-nav shell" aria-label="Primary navigation">
        <Link className="brand" href="/"><Image src={LOGO} alt="" width={30} height={30} priority /><span>Gaia Research</span></Link>
        <NavLinks />
        <LightSwitch />
        <a className="nav-github" href={GITHUB} target="_blank" rel="noreferrer">GitHub <Icon name="out" /></a>
        <NavMenu />
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="colophon field-ink">
      <div className="shell">
        <div className="colophon-grid">
          <div>
            <div className="colophon-brand"><Image src={LOGO} alt="" width={42} height={42} /><span>Gaia Research</span></div>
            <p>An open lab for AI agents. What we claim, we show.</p>
          </div>
          <nav className="colophon-links" aria-label="Footer">
            <div>
              <p>The lab</p>
              <Link href="/research" prefetch={false}><span>Research</span></Link>
              <Link href="/blog" prefetch={false}><span>Blog</span></Link>
              <Link href="/labs" prefetch={false}><span>Labs</span></Link>
              <Link href="/about" prefetch={false}><span>About</span></Link>
            </div>
            <div>
              <p>The system</p>
              <a href={TREE} target="_blank" rel="noreferrer"><span>Gaia Skill Tree</span> <Icon name="out" /></a>
              <a href={HEAVEN} target="_blank" rel="noreferrer"><span>Gaia Skill Heaven</span> <Icon name="out" /></a>
              <Link href="/mcp" prefetch={false}><span>Gaia MCP has moved</span></Link>
            </div>
            <div>
              <p>The source</p>
              <a href={GITHUB} target="_blank" rel="noreferrer"><span>GitHub</span> <Icon name="out" /></a>
              <Link href="/#directives" prefetch={false}><span>House rules</span></Link>
            </div>
          </nav>
        </div>
        <div className="colophon-foot">
          <span>Gaia Research, 2026. Built in the open.</span>
          <Pegs />
        </div>
      </div>
    </footer>
  );
}
