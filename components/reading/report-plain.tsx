import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { ReportFrame } from "./ReportFrame";
import { reportComponents } from "./report-prose";
import { rehypeReport } from "./report-rehype";
// Last: it refines the shared reading styles that ReportFrame brings.
import "@/app/research/report.css";

const body = { rehypePlugins: [rehypeReport], components: reportComponents };

/** A report that is a heading, facts and one Markdown body. Reports with a layout of their own use ReportFrame. */
export function PlainReport(props: Omit<ComponentProps<typeof ReportFrame>, "body" | "className">) {
  return <ReportFrame {...props} className="rpt" body={body} />;
}

/** The way out at the foot of a report. */
export function BackButton({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="button secondary" href={href} prefetch={false}>{children} <span className="arrow-icon"><Icon name="arrow" /></span></Link>;
}
