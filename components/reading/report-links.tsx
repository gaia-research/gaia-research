import Link from "next/link";
import { Icon, type IconName } from "@/components/Icon";

export type ReportLink = {
  href: string;
  label: string;
  /** Only where the destination does not decide it. "back" stands before the label. */
  icon?: IconName;
  /** Saves the file under this name instead of opening it. */
  download?: string;
};

/** A file in public/ (a replay, a PDF, a video) is not a page: the router cannot open it. */
export const isFile = (href: string) => /^\/(?:reports|assets)\/|^\/[^?#]*\.\w+(?:[?#]|$)/.test(href);

/** The row of links under a report's heading. */
export function ReportLinks({ links }: { links: readonly ReportLink[] }) {
  return (
    <div className="report-links">
      {links.map((link) => {
        const { href, label, download } = link;
        const outside = /^https?:/.test(href);
        const icon = link.icon ?? (download ? "down" : outside || isFile(href) ? "out" : "arrow");
        const drawn = <span className="arrow-icon"><Icon name={icon} /></span>;
        const inside = icon === "back" ? <>{drawn} {label}</> : <>{label} {drawn}</>;
        if (outside || download) return <a key={href + label} href={href} download={download} target="_blank" rel="noreferrer">{inside}</a>;
        if (isFile(href)) return <a key={href + label} href={href}>{inside}</a>;
        return <Link key={href + label} href={href} prefetch={false}>{inside}</Link>;
      })}
    </div>
  );
}
