import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import { VideoFacade } from "@/components/reading/VideoFacade";
import novaAuthor from "@/content/authors/nova.json";
import { agentPluginsSkillLandscapeThumbnail } from "@/data/blog";
import postMd from "@/content/blog/agent-plugins-skill-landscape/post.md";
import "../post-b.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/agent-plugins-skill-landscape";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${agentPluginsSkillLandscapeThumbnail.src.src}`;
const articleDescription =
  "A package format for portable agent capabilities: skills, MCP servers, and client permissions all traveling together.";

export const metadata = {
  title: "Agent Plugins: The Skill Landscape Just Got a Package Format",
  description: articleDescription,
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: "Agent Plugins: The Skill Landscape Just Got a Package Format",
    description: articleDescription,
    publishedTime: "2026-08-19T00:00:00+08:00",
    authors: [novaAuthor.display_name],
    images: [{ url: agentPluginsSkillLandscapeThumbnail.src.src, width: 1600, height: 900, alt: agentPluginsSkillLandscapeThumbnail.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Agent Plugins: The Skill Landscape Just Got a Package Format",
    description: articleDescription,
    images: [agentPluginsSkillLandscapeThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: "Agent Plugins: The Skill Landscape Just Got a Package Format",
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: "2026-08-19T00:00:00+08:00",
  author: {
    "@type": "Person",
    name: novaAuthor.display_name,
    url: novaAuthor.links.github,
  },
  publisher: {
    "@type": "Organization",
    name: "Gaia Research",
    url: siteUrl,
  },
};

function LayerCakeFigure() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <svg viewBox="0 0 960 560" role="img" aria-labelledby="plugin-layers-title plugin-layers-desc">
        <title id="plugin-layers-title">Agent Plugin architecture</title>
        <desc id="plugin-layers-desc">Agent Plugins package Agent Skills and MCP server declarations, while the client owns runtime, permissions, and user experience.</desc>
        <text x="480" y="54" textAnchor="middle" fill="var(--ink)" fontSize="28" fontWeight="700">The new portable boundary</text>
        <rect x="150" y="92" width="660" height="92" rx="14" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <text x="480" y="128" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="18" fontWeight="700">AGENT CLIENT</text>
        <text x="480" y="158" textAnchor="middle" fill="var(--ink-2)" fontSize="15">runtime · permissions · UX · policy</text>
        <path d="M480 184V224" stroke="var(--rule)" strokeWidth="2" />
        <path d="M472 216L480 224L488 216" fill="none" stroke="var(--rule)" strokeWidth="2" />
        <rect x="150" y="224" width="660" height="232" rx="18" fill="var(--paper)" stroke="var(--fig-amber)" strokeWidth="2" />
        <text x="480" y="264" textAnchor="middle" fill="var(--fig-amber-deep)" fontSize="21" fontWeight="700">AGENT PLUGIN</text>
        <text x="480" y="290" textAnchor="middle" fill="var(--ink-2)" fontSize="14">portable distribution boundary</text>
        <rect x="202" y="324" width="248" height="92" rx="12" fill="var(--paper)" stroke="var(--blue)" />
        <text x="326" y="360" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="18" fontWeight="700">Agent Skills</text>
        <text x="326" y="388" textAnchor="middle" fill="var(--ink-2)" fontSize="14">how to perform</text>
        <rect x="510" y="324" width="248" height="92" rx="12" fill="var(--paper)" stroke="var(--pink)" />
        <text x="634" y="360" textAnchor="middle" fill="var(--pink-deep)" fontSize="18" fontWeight="700">MCP Servers</text>
        <text x="634" y="388" textAnchor="middle" fill="var(--ink-2)" fontSize="14">what can be reached</text>
        <text x="480" y="510" textAnchor="middle" fill="var(--ink-3)" fontSize="14">plugin.json + skills/ + mcp.json</text>
      </svg>
    </ScrollFrame>
  );
}

function McpChangeFigure() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <svg viewBox="0 0 1100 620" role="img" aria-labelledby="plugin-mcp-title plugin-mcp-desc">
        <title id="plugin-mcp-title">MCP before and after Agent Plugins</title>
        <desc id="plugin-mcp-desc">Before Agent Plugins, one MCP server may require multiple client-specific configurations. Agent Plugins introduces one portable mcp.json which clients translate into their native runtime configuration.</desc>
        <text x="550" y="52" textAnchor="middle" fill="var(--ink)" fontSize="28" fontWeight="700">MCP keeps the protocol. Plugins standardize the suitcase.</text>
        <text x="275" y="108" textAnchor="middle" fill="var(--ink-2)" fontSize="18" fontWeight="700">BEFORE</text>
        <rect x="150" y="138" width="250" height="72" rx="12" fill="var(--paper)" stroke="var(--pink)" />
        <text x="275" y="181" textAnchor="middle" fill="var(--ink)" fontSize="16">MCP Server</text>
        <path d="M275 210V250" stroke="var(--ink-3)" strokeWidth="2" />
        <path d="M275 250L125 312" stroke="var(--ink-3)" strokeWidth="2" />
        <path d="M275 250L275 312" stroke="var(--ink-3)" strokeWidth="2" />
        <path d="M275 250L425 312" stroke="var(--ink-3)" strokeWidth="2" />
        <rect x="55" y="312" width="140" height="70" rx="10" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <text x="125" y="341" textAnchor="middle" fill="var(--ink-2)" fontSize="15.5">Client A</text>
        <text x="125" y="362" textAnchor="middle" fill="var(--ink-3)" fontSize="15.5">config shape A</text>
        <rect x="205" y="312" width="140" height="70" rx="10" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <text x="275" y="341" textAnchor="middle" fill="var(--ink-2)" fontSize="15.5">Client B</text>
        <text x="275" y="362" textAnchor="middle" fill="var(--ink-3)" fontSize="15.5">config shape B</text>
        <rect x="355" y="312" width="140" height="70" rx="10" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <text x="425" y="341" textAnchor="middle" fill="var(--ink-2)" fontSize="15.5">Client C</text>
        <text x="425" y="362" textAnchor="middle" fill="var(--ink-3)" fontSize="15.5">config shape C</text>
        <text x="275" y="432" textAnchor="middle" fill="var(--pink-deep)" fontSize="15.5">same server · repeated packaging work</text>
        <line x1="550" y1="110" x2="550" y2="540" stroke="var(--rule)" strokeDasharray="5 8" />
        <text x="825" y="108" textAnchor="middle" fill="var(--fig-amber-deep)" fontSize="18" fontWeight="700">AGENT PLUGINS</text>
        <rect x="680" y="138" width="290" height="74" rx="12" fill="var(--paper)" stroke="var(--fig-amber)" />
        <text x="825" y="169" textAnchor="middle" fill="var(--fig-amber-deep)" fontSize="16" fontWeight="700">portable mcp.json</text>
        <text x="825" y="191" textAnchor="middle" fill="var(--ink-2)" fontSize="15.5">stdio · streamable-http · sse</text>
        <path d="M825 212V260" stroke="var(--fig-amber)" strokeWidth="2" />
        <rect x="710" y="260" width="230" height="74" rx="12" fill="var(--paper)" stroke="var(--blue)" />
        <text x="825" y="290" textAnchor="middle" fill="var(--fig-blue-deep)" fontSize="15.5" fontWeight="700">Client Adapter</text>
        <text x="825" y="312" textAnchor="middle" fill="var(--ink-2)" fontSize="15.5">maps portable → native</text>
        <path d="M825 334V380" stroke="var(--ink-3)" strokeWidth="2" />
        <rect x="635" y="380" width="380" height="78" rx="12" fill="var(--paper)" stroke="var(--fig-rule-strong)" />
        <text x="825" y="410" textAnchor="middle" fill="var(--ink)" fontSize="15.5">Native agent runtime</text>
        <text x="825" y="435" textAnchor="middle" fill="var(--ink-3)" fontSize="15.5">client still owns connection + permissions</text>
        <text x="825" y="506" textAnchor="middle" fill="var(--fig-amber-deep)" fontSize="15.5">one portable declaration</text>
        <text x="550" y="580" textAnchor="middle" fill="var(--ink-3)" fontSize="15.5">Architecture diagram · not benchmark data</text>
      </svg>
    </ScrollFrame>
  );
}

function PortabilityFigure() {
  return (
    <ScrollFrame as="figure" className="blog-figure blog-figure-chart">
      <svg viewBox="0 0 980 430" role="img" aria-labelledby="plugin-trust-title plugin-trust-desc">
        <title id="plugin-trust-title">Portability is ahead of trust</title>
        <desc id="plugin-trust-desc">An illustrative comparison showing that Agent Plugins v1 standardizes packaging while permissions, trust, sandboxing, and authorization remain mostly client-controlled.</desc>
        <text x="70" y="66" fill="var(--ink)" fontSize="27" fontWeight="700">Portability is ahead of trust.</text>
        <text x="70" y="102" fill="var(--ink-2)" fontSize="14">Illustrative · not measured data</text>
        <text x="70" y="176" fill="var(--ink-2)" fontSize="16">Packaging interoperability</text>
        <rect x="310" y="151" width="570" height="34" rx="7" fill="var(--paper-under)" />
        <rect x="310" y="151" width="520" height="34" rx="7" fill="var(--blue)" />
        <text x="70" y="248" fill="var(--ink-2)" fontSize="16">Trust interoperability</text>
        <rect x="310" y="223" width="570" height="34" rx="7" fill="var(--paper-under)" />
        <rect x="310" y="223" width="132" height="34" rx="7" fill="var(--pink)" />
        <line x1="70" y1="300" x2="880" y2="300" stroke="var(--rule)" />
        <text x="70" y="340" fill="var(--fig-blue-deep)" fontSize="14">v1 portable:</text>
        <text x="190" y="340" fill="var(--ink-2)" fontSize="14">skills · MCP configuration · package manifest</text>
        <text x="70" y="374" fill="var(--pink-deep)" fontSize="14">client-owned:</text>
        <text x="190" y="374" fill="var(--ink-2)" fontSize="14">permissions · sandboxing · OAuth · approval UX</text>
      </svg>
    </ScrollFrame>
  );
}

function loadPost() {
  // Strip H1 title & subtitle since header renders them
  return postMd.split("\n").slice(4).join("\n").trim();
}

export default function BlogPostPage() {
  const body = loadPost();
  return (
    <ArticleFrame
      slug="agent-plugins-skill-landscape"
      title="Agent Plugins: The Skill Landscape Just Got a Package Format"
      summary="A package format for portable agent capabilities: skills, MCP servers, and client permissions all traveling together."
      published={{ date: "2026-08-19", label: "August 19, 2026" }}
      credits={{ authors: ["nova"] }}
      plate={agentPluginsSkillLandscapeThumbnail}
      structuredData={articleStructuredData}
      className="pb"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          SVG_1_LAYER_CAKE: <LayerCakeFigure />,
          SVG_2_MCP_CHANGE: <McpChangeFigure />,
          SVG_3_PORTABILITY_TRUST: <PortabilityFigure />,
          YOUTUBE_EMBED_AGENT_PLUGINS: (
            <figure className="blog-video">
              <VideoFacade src="https://www.youtube-nocookie.com/embed/UaeWJK_vv-Y" title="Agent Plugins — Technical Overview" />
            </figure>
          ),
        })}
      >
        {body}
      </Markdown>
    </ArticleFrame>
  );
}
