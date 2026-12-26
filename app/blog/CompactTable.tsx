import type { ComponentPropsWithoutRef } from "react";
import { ScrollFrame } from "@/components/reading/ScrollFrame";

type Props = ComponentPropsWithoutRef<"table"> & { node?: unknown };

/** A Markdown table that is set smaller, with even columns, on a phone. */
export function CompactTable({ node: _node, wide, ...table }: Props & { wide?: boolean }) {
  return (
    <ScrollFrame
      className={wide ? "table-scroll-container is-wide" : "table-scroll-container"}
      label="Table, scrolls sideways on small screens"
      always
    >
      <table {...table} />
    </ScrollFrame>
  );
}

/** Five columns of prose need the whole sheet, like the wide drawings. */
export function WideTable(props: Props) {
  return <CompactTable wide {...props} />;
}
