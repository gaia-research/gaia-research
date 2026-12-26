import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import { VideoFacade } from "@/components/reading/VideoFacade";
import { ArticleFrame } from "@/components/reading/ArticleFrame";
import { figures } from "@/components/reading/prepare";
import { ScrollFrame } from "@/components/reading/ScrollFrame";
import { currencySafeRemarkPlugins } from "@/lib/blog/currency-safe-remark-plugins";
import novaAuthor from "@/content/authors/nova.json";
import { reflexAgentsClassifiersThumbnail } from "@/data/blog";
import postMd from "@/content/blog/reflex-agents-and-classifiers/post.md";
import "../post.css";

export const dynamic = "force-static";
export const revalidate = false;

const siteUrl = "https://research.gaiaskilltree.com";
const articlePath = "/blog/reflex-agents-and-classifiers";
const articleUrl = `${siteUrl}${articlePath}`;
const thumbnailUrl = `${siteUrl}${reflexAgentsClassifiersThumbnail.src.src}`;
const articleTitle = "The Return of the Simple Reflex Agent: Why Jev Is a Classifier, and Why That Matters";
const articleDescription =
  "Jev makes fast typed decisions instead of generating prose. Its useful return to reflex agents and probabilistic classification puts frontier LLM calls and local classifiers on the same audit list.";
const publishedTime = "2026-09-26T00:00:00+08:00";

export const metadata = {
  title: articleTitle,
  description: articleDescription,
  keywords: ["Jev", "TypeSafe AI", "simple reflex agent", "probabilistic classifier", "System One model", "Gaia Research"],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articlePath,
    title: articleTitle,
    description: articleDescription,
    publishedTime,
    authors: [novaAuthor.display_name],
    images: [{ url: reflexAgentsClassifiersThumbnail.src.src, width: 1600, height: 900, alt: reflexAgentsClassifiersThumbnail.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: articleTitle,
    description: articleDescription,
    images: [reflexAgentsClassifiersThumbnail.src.src],
  },
};

const articleStructuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: articleTitle,
  description: articleDescription,
  image: thumbnailUrl,
  url: articleUrl,
  datePublished: publishedTime,
  author: { "@type": "Person", name: novaAuthor.display_name, url: novaAuthor.links.github },
  publisher: { "@type": "Organization", name: "Gaia Research", url: siteUrl },
};

function SvgReflexArchitecture() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure" cue={false}>
      <svg viewBox="0 0 600 450" role="img" aria-labelledby="reflex-title reflex-desc">
        <title id="reflex-title">Autoregressive LLM vs. Simple Reflex Classifier</title>
        <desc id="reflex-desc">
          A frontier model generates and parses text before a branch; a classifier scores fixed options and branches directly. This is an
          architectural comparison, not a measured timing result.
        </desc>
        <text x="300" y="38" textAnchor="middle" fill="var(--ink)" fontSize="21" fontWeight="700">
          Two ways to decide
        </text>
        <text x="300" y="62" textAnchor="middle" fill="var(--ink-2)" fontSize="14">
          Same input: should this ticket be escalated?
        </text>
        <rect x="24" y="86" width="552" height="140" rx="12" fill="var(--pink-wash)" stroke="var(--pink)" />
        <text x="42" y="112" fill="var(--tx-pink)" fontSize="18" fontWeight="700">
          Autoregressive LLM
        </text>
        <text x="42" y="140" fill="var(--ink)" fontSize="15">
          Prompt + context → generate answer tokens
        </text>
        <text x="42" y="165" fill="var(--ink)" fontSize="15">
          → parse JSON → validate → branch
        </text>
        <text x="42" y="201" fill="var(--tx-pink)" fontSize="14">
          Open-ended text output, even for a binary decision
        </text>
        <rect x="24" y="242" width="552" height="140" rx="12" fill="var(--blue-wash)" stroke="var(--blue)" />
        <text x="42" y="268" fill="var(--tx-blue)" fontSize="18" fontWeight="700">
          Simple reflex classifier
        </text>
        <text x="42" y="296" fill="var(--ink)" fontSize="15">
          Percept + fixed options → score candidates
        </text>
        <text x="42" y="321" fill="var(--ink)" fontSize="15">
          → choose an action → branch
        </text>
        <text x="42" y="357" fill="var(--tx-blue)" fontSize="14">
          Bounded decision; state can live in surrounding code
        </text>
        <text x="300" y="423" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          Architecture analogy · Russell &amp; Norvig, ch. 2 · not timing data
        </text>
      </svg>
      <figcaption>
        Figure 1: The branch does not need prose. Jev offers a typed decision interface; this diagram does not assert how Jev implements its
        model internally.
      </figcaption>
    </ScrollFrame>
  );
}

function SvgBenchmarkComparison() {
  return (
    <ScrollFrame as="figure" className="blog-post-figure" cue={false}>
      <svg viewBox="0 0 600 450" role="img" aria-labelledby="bench-title bench-desc">
        <title id="bench-title">Accuracy vs. Latency / Cost tradeoff: Custom Classifier vs Jev vs Claude Fable 5.1</title>
        <desc id="bench-desc">
          On Janardhan's 200-item benchmark Jev scored 72.5 percent and Claude Fable 5.1 scored 84 percent. A custom classifier's accuracy
          is task dependent and not plotted on this benchmark. Latency and cost below are separate deployment characteristics, not
          measurements from that benchmark.
        </desc>
        <text x="300" y="36" textAnchor="middle" fill="var(--ink)" fontSize="21" fontWeight="700">
          Accuracy is not the only axis
        </text>
        <text x="28" y="68" fill="var(--ink-2)" fontSize="15">
          Janardhan: 200 items, same six-model test
        </text>
        <text x="28" y="101" fill="var(--tx-pink)" fontSize="16">
          Fable 5.1
        </text>
        <rect x="185" y="83" width="336" height="24" rx="4" fill="var(--pink)" />
        <text x="532" y="101" fill="var(--ink)" fontSize="16">
          84.0%
        </text>
        <text x="28" y="143" fill="var(--tx-blue)" fontSize="16">
          Jev
        </text>
        <rect x="185" y="125" width="290" height="24" rx="4" fill="var(--blue)" />
        <text x="486" y="143" fill="var(--ink)" fontSize="16">
          72.5%
        </text>
        <text x="28" y="181" fill="var(--tx-green)" fontSize="16">
          Custom
        </text>
        <text x="185" y="181" fill="var(--ink-2)" fontSize="14">
          Not tested on these items
        </text>
        <line x1="28" y1="204" x2="572" y2="204" stroke="var(--rule)" />
        <text x="28" y="234" fill="var(--ink-2)" fontSize="16" fontWeight="700">
          Deployment tradeoff (different evidence)
        </text>
        <text x="28" y="270" fill="var(--tx-green)" fontSize="16">
          Custom
        </text>
        <text x="185" y="270" fill="var(--ink)" fontSize="14">
          Local, no per-query fee; train on labels
        </text>
        <text x="28" y="307" fill="var(--tx-blue)" fontSize="16">
          Jev
        </text>
        <text x="185" y="307" fill="var(--ink)" fontSize="14">
          70–500 ms; $0.042/M input
        </text>
        <text x="28" y="344" fill="var(--tx-pink)" fontSize="16">
          Frontier
        </text>
        <text x="185" y="344" fill="var(--ink)" fontSize="14">
          More flexible; model-specific cost
        </text>
        <text x="300" y="396" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          Accuracy: Janardhan · speed/price: TypeSafe claim
        </text>
        <text x="300" y="416" textAnchor="middle" fill="var(--ink-2)" fontSize="13">
          Local row: architecture, not a measured benchmark
        </text>
      </svg>
      <figcaption>
        Figure 2: Accuracy comes from one small shared test. Speed and price come from TypeSafe's published claims; local economics depend
        on deployment. Do not compare the custom model's task-specific score directly with Janardhan's test.
      </figcaption>
    </ScrollFrame>
  );
}

function YoutubeEmbed() {
  return (
    <figure className="blog-video">
      <VideoFacade
        src="https://www.youtube-nocookie.com/embed/0zFfcEr1e9U"
        title="Jev by TypeSafe AI | What is a System-1 Decision Model | CampusX"
      />
      <figcaption>CampusX explainer (third-party commentary, not an official TypeSafe video).</figcaption>
    </figure>
  );
}

function loadPost() {
  return postMd.split("\n").slice(4).join("\n").trim();
}

export default function ReflexAgentsClassifiersPage() {
  return (
    <ArticleFrame
      slug="reflex-agents-and-classifiers"
      title={articleTitle}
      summary="A fast typed decision is a welcome alternative to asking a frontier model to write a boolean. A trained local classifier may be better still."
      published={{ date: "2026-09-26", label: "September 26, 2026" }}
      credits={{ authors: ["nova"] }}
      plate={reflexAgentsClassifiersThumbnail}
      structuredData={articleStructuredData}
      className="pa"
    >
      <Markdown
        remarkPlugins={currencySafeRemarkPlugins}
        rehypePlugins={[rehypeKatex]}
        components={figures({
          SVG_REFLEX_ARCHITECTURE: <SvgReflexArchitecture />,
          SVG_BENCHMARK_COMPARISON: <SvgBenchmarkComparison />,
          YOUTUBE_EMBED: <YoutubeEmbed />,
        })}
      >
        {loadPost()}
      </Markdown>
    </ArticleFrame>
  );
}
