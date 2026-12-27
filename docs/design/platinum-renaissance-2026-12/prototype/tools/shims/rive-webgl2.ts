// @rive-app/webgl2 ships as a UMD file. Next's bundler exposes its members as
// named exports; esbuild exposes them on `default`. This shim gives the
// production character adapter (lib/milim-rive/character.ts) the named exports
// it expects, with no change to that file.
// "rive-runtime-real" is resolved to the package file by tools/build.mjs.
// @ts-expect-error virtual specifier
import * as real from "rive-runtime-real";

const rive = (real as { default?: unknown }).default ?? real;
const r = rive as Record<string, unknown>;

export const Rive = r.Rive;
export const RuntimeLoader = r.RuntimeLoader;
export const Layout = r.Layout;
export const Fit = r.Fit;
export const Alignment = r.Alignment;
export default rive;
