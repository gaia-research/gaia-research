"use client";

import { useEffect, useState } from "react";

/** The address a lost visitor asked for. The page is prerendered once for every address, so only the browser knows it. */
export function AskedPath() {
  const [path, setPath] = useState("");
  useEffect(() => setPath(window.location.pathname), []);
  return <p className="nf-path"><span className="sr-only">Address asked for: </span><code>{path || "\u00a0"}</code></p>;
}
