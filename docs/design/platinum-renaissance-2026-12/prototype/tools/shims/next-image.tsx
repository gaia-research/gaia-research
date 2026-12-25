// Stand-in for next/image in the prototype: a plain <img> with the same props
// the Milim components pass.
import type { ImgHTMLAttributes } from "react";

type Src = string | { src: string; width?: number; height?: number };
type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: Src;
  priority?: boolean;
  fill?: boolean;
};

export default function Image({ src, priority, fill: _fill, alt = "", ...rest }: Props) {
  const url = typeof src === "string" ? src : src.src;
  return <img src={url} alt={alt} loading={priority ? "eager" : "lazy"} decoding="async" {...rest} />;
}
