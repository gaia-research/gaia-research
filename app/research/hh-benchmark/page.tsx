import Link from "next/link";
import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { Icon } from "@/components/Icon";
import { StatusChip } from "@/components/reading/report-chip";
import { reportBody } from "@/components/reading/report-markdown";
import { BackButton, PlainReport } from "@/components/reading/report-plain";
// loaded as raw text by webpack asset/source
import methodologyMd from "@/content/reports/hh-benchmark/methodology.md";

export const metadata = {
  title: "The Hell Heaven Benchmark — Methodology",
  description:
    "How Gaia Research benchmarks agent skills: marginal efficacy against established model baselines, the Heaven/Hell summon axis, and empirical polarity measurement. Arc I verified.",
};

// Render while the Markdown source is present at build time; Cloudflare Workers
// cannot read the deployed filesystem during a request.
export const dynamic = "force-static";
export const revalidate = false;

const REPO = "https://github.com/gaia-research/gaia-research";
const REPLAY = "/reports/hh-benchmark/kc9-demo-replay.html";

const facts = [
  { term: "Origin", detail: "Gaia Research · Open method" },
  { term: "Scope", detail: "v1 marginal efficacy" },
  { term: "Status", detail: <StatusChip status="VRF" label="Arc I verified" scope="Arc I" /> },
];

const links = [
  { href: "/research/hh-benchmark/claims", label: "Claim index" },
  { href: REPLAY, label: "Interactive replay" },
  { href: `${REPO}/blob/main/docs/skill-heaven/VISION.md`, label: "Vision" },
  { href: `${REPO}/blob/main/docs/skill-heaven/MISSION.md`, label: "Mission" },
  { href: `${REPO}/issues/62`, label: "Help wanted" },
];

/**
 * The demo is the fastest way into the method, so it sits above it. Narrated, so
 * it never starts by itself and nothing is fetched before the viewer presses play.
 * Every spoken line is also burned into the picture; the caption track holds the
 * same lines for software that reads captions, and is off until it is chosen.
 */
function DemoVideo() {
  return (
    <figure className="report-video">
      <video
        controls
        playsInline
        preload="none"
        poster="/reports/hh-benchmark/kc9-demo-poster.jpg"
        src="/reports/hh-benchmark/kc9-demo.mp4"
        aria-label="The KC9 three-minute demo: one task run under three loadouts — native, the doorless floor, and one curated skill — against a single shared endpoint. Narrated, with every spoken line also shown on screen."
      >
        <track kind="captions" srcLang="en" label="English" src="/reports/hh-benchmark/kc9-demo.vtt" />
      </video>
      <figcaption>
        <strong>The three-minute demo.</strong> One task, three loadouts, one endpoint &mdash;
        played back from the run that produced it. Every figure on screen is read out of{" "}
        <a href={`${REPO}/blob/main/content/reports/hh-benchmark/data/kc9-demo-transcript.jsonl`} target="_blank" rel="noreferrer">kc9-demo-transcript.jsonl</a>{" "}
        at render time, so the video cannot state a figure the records do not; ‡ marks the one
        pole that was measured but never committed. Narrated &mdash; and every spoken line is the
        same string shown on screen, so nothing is said that is not also read. Step through it
        yourself on the{" "}
        <a href={REPLAY}>interactive replay <span className="arrow-icon"><Icon name="out" /></span></a>, or read the{" "}
        <Link href="/research/hh-benchmark/claims">claim index <span className="arrow-icon"><Icon name="arrow" /></span></Link>.
      </figcaption>
    </figure>
  );
}

export default function HhBenchmarkPage() {
  return (
    <PlainReport
      slug="hh-benchmark"
      kind="Research · Method · Arc I verified"
      title="The Hell Heaven Benchmark"
      deck={<>How do you benchmark a <em>skill</em>? A drug-trial method, drafted in public &mdash; receipts before results.</>}
      facts={facts}
      links={links}
      lead={<DemoVideo />}
      foot={
        <>
          <p>Arc I baseline pricing and machine claim verification are complete. The HH Index over the Heaven/Hell summon axis is in the works. If you benchmark models or skills, come build Arc II with us.</p>
          {/* lexicon-allow: anchor slug of the line name, not N9's retired repo name */}
          <BackButton href="/#skill-heaven-hell">Back to Skill Heaven/Hell</BackButton>
        </>
      }
    >
      <Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>{reportBody(methodologyMd)}</Markdown>
    </PlainReport>
  );
}
