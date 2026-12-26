// The figure recolour map.
//
// The live site's article figures are inline SVG and inline styles written for
// the old obsidian canvas, with colours typed as hex (a slate neutral ramp plus
// sky, pink, emerald, amber, red and violet accents). Design tokens cannot
// reach a typed hex, so moving the figures to the new world is a mapping job:
// each old hex names one role, and each role has one new colour.
//
// The prototype applies this map when it bundles the production pages
// (tools/build.mjs, through tools/legacy.mjs). The same table is the migration rule for the
// engineering campaign: replace each typed hex with the CSS variable named
// here, then check every figure by eye.

/** OKLCH -> sRGB hex (D65). Out-of-gamut channels are clamped. */
export function oklch(l, c, h) {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const [L, M, S] = [l_ ** 3, m_ ** 3, s_ ** 3];
  const lin = [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
  return (
    "#" +
    lin
      .map((v) => {
        const s = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055;
        return Math.round(Math.min(1, Math.max(0, s)) * 255).toString(16).padStart(2, "0");
      })
      .join("")
  );
}

// New roles. `var` is the CSS custom property a figure should use in production.
export const ROLES = {
  paper: { var: "--paper", hex: oklch(0.985, 0.004, 250) },
  paperUnder: { var: "--paper-under", hex: oklch(0.955, 0.009, 250) },
  rule: { var: "--rule", hex: oklch(0.86, 0.028, 250) },
  ruleStrong: { var: "--fig-rule-strong", hex: oklch(0.74, 0.032, 255) },
  ink3: { var: "--ink-3", hex: oklch(0.5, 0.03, 282) },
  ink2: { var: "--ink-2", hex: oklch(0.42, 0.026, 290) },
  ink: { var: "--ink", hex: oklch(0.23, 0.022, 300) },
  blue: { var: "--blue", hex: oklch(0.55, 0.19, 256) },
  blueSoft: { var: "--blue-soft", hex: oklch(0.8, 0.085, 248) },
  blueWash: { var: "--blue-wash", hex: oklch(0.955, 0.024, 244) },
  pink: { var: "--pink", hex: oklch(0.67, 0.22, 355) },
  pinkDeep: { var: "--pink-deep", hex: oklch(0.5, 0.2, 356) },
  pinkWash: { var: "--pink-wash", hex: oklch(0.945, 0.036, 352) },
  yellow: { var: "--yellow", hex: oklch(0.905, 0.158, 98) },
  amber: { var: "--fig-amber", hex: oklch(0.66, 0.145, 72) },
  green: { var: "--fig-green", hex: oklch(0.52, 0.13, 155) },
  greenSoft: { var: "--fig-green-soft", hex: oklch(0.8, 0.11, 155) },
  greenWash: { var: "--fig-green-wash", hex: oklch(0.945, 0.045, 155) },
  red: { var: "--fig-red", hex: oklch(0.56, 0.21, 28) },
  redSoft: { var: "--fig-red-soft", hex: oklch(0.78, 0.11, 25) },
  redWash: { var: "--fig-red-wash", hex: oklch(0.945, 0.035, 25) },
  violet: { var: "--violet", hex: oklch(0.56, 0.19, 300) },
  violetSoft: { var: "--fig-violet-soft", hex: oklch(0.8, 0.09, 300) },
};

// Old hex -> role. Neutrals invert (the darkest canvas becomes paper, the
// lightest text becomes ink); accents keep their meaning and move to the tone
// that reads on paper.
const MAP = {
  // canvas and raised surfaces
  "05060a": "paper", "030712": "paper", "090d16": "paper", "0b0f19": "paper", "0b1220": "paper", "0c1222": "paper",
  "0e1424": "paper", "0f172a": "paper", "0b0c13": "paper", "10121d": "paperUnder", "000000": "paper", "111827": "paperUnder",
  "1e293b": "paperUnder", "1f2937": "paperUnder", "141624": "rule", "242a40": "rule",
  // lines
  "334155": "rule", "374151": "rule", "475569": "ruleStrong", "4b5563": "ruleStrong",
  // text, dim to bright
  "64748b": "ink3", "6b7280": "ink3", "858ba4": "ink3", "94a3b8": "ink2", "9ca3af": "ink2", "bec2d4": "ink2", "8c90aa": "ink2",
  "cbd5e1": "ink2", "d1d5db": "ink2", "e2e8f0": "ink", "e5e7eb": "ink", "f1f5f9": "ink", "f0f1f5": "ink", "f8fafc": "ink", "ffffff": "ink", "fff": "ink",
  // sky -> pencil blue
  "38bdf8": "blue", "0ea5e9": "blue", "0284c7": "blue", "3b82f6": "blue", "60a5fa": "blue", "2563eb": "blue",
  "7dd3fc": "blueSoft", "bae6fd": "blueSoft", "93c5fd": "blueSoft", "082f49": "blueWash", "0c4a6e": "blueWash", "075985": "blueWash",
  // pink
  "ec4899": "pink", "f472b6": "pink", "db2777": "pinkDeep", "be185d": "pinkDeep", "f9a8d4": "pink", "fbcfe8": "pinkWash", "500724": "pinkWash", "831843": "pinkWash",
  // emerald, green: the good outcome
  "34d399": "green", "10b981": "green", "22c55e": "green", "059669": "green", "16a34a": "green", "4ade80": "green",
  "6ee7b7": "greenSoft", "a7f3d0": "greenSoft", "86efac": "greenSoft", "064e3b": "greenWash", "022c22": "greenWash", "065f46": "greenWash", "14532d": "greenWash",
  // amber, yellow: attention, in review
  "fbbf24": "amber", "f59e0b": "amber", "d97706": "amber", "eab308": "amber", "facc15": "amber", "fde68a": "yellow", "fcd34d": "yellow", "fef3c7": "yellow", "451a03": "yellow", "78350f": "yellow",
  // red, rose: the cost, the failure
  "f87171": "red", "ef4444": "red", "dc2626": "red", "f43f5e": "red", "e11d48": "red", "fb7185": "red",
  "fca5a5": "redSoft", "fda4af": "redSoft", "fecaca": "redSoft", "450a0a": "redWash", "7f1d1d": "redWash", "4c0519": "redWash", "881337": "redWash",
  // violet: Skill Heaven's colour, kept where a figure uses it
  "a855f7": "violet", "818cf8": "violet", "8b5cf6": "violet", "6366f1": "violet", "c084fc": "violet", "a78bfa": "violet", "c4b5fd": "violetSoft", "ddd6fe": "violetSoft", "2e1065": "violetSoft", "1e1b4b": "violetSoft",
};

export const RECOLOUR = Object.fromEntries(Object.entries(MAP).map(([old, role]) => [old, ROLES[role].hex]));

// ── Colours outside the table ────────────────────────────────────────────────
// The long tail (some 250 one-off shades: near-black panels, dim tinted
// borders, pale tinted text) is mapped by rule rather than by hand. A colour's
// hue picks its family; its lightness on the old dark canvas picks its job on
// paper. Dark tinted panel -> pale wash. Dim tinted border -> soft line.
// Bright accent -> the family's main tone. Pale tinted text -> the deep tone.

/** sRGB hex -> OKLCH [l, c, h]. */
export function toOklch(hex) {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bb = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  return [L, Math.hypot(a, bb), ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360];
}

const FAMILIES = {
  pink: { main: ROLES.pink.hex, soft: oklch(0.8, 0.1, 355), wash: ROLES.pinkWash.hex, deep: ROLES.pinkDeep.hex },
  red: { main: ROLES.red.hex, soft: ROLES.redSoft.hex, wash: ROLES.redWash.hex, deep: oklch(0.42, 0.16, 28) },
  amber: { main: ROLES.amber.hex, soft: ROLES.yellow.hex, wash: oklch(0.96, 0.06, 95), deep: oklch(0.45, 0.1, 72) },
  green: { main: ROLES.green.hex, soft: ROLES.greenSoft.hex, wash: ROLES.greenWash.hex, deep: oklch(0.38, 0.1, 155) },
  blue: { main: ROLES.blue.hex, soft: ROLES.blueSoft.hex, wash: ROLES.blueWash.hex, deep: oklch(0.4, 0.14, 256) },
  violet: { main: ROLES.violet.hex, soft: ROLES.violetSoft.hex, wash: oklch(0.948, 0.034, 302), deep: oklch(0.4, 0.15, 300) },
};

function family(h) {
  if (h >= 340 || h < 10) return "pink";
  if (h < 45) return "red";
  if (h < 110) return "amber";
  if (h < 185) return "green";
  if (h < 275) return "blue";
  return "violet";
}

/** The rule-based mapping for a six-digit hex that is not in the table. */
export function byRule(hex6) {
  const [l, c, h] = toOklch(hex6);
  // Slate greys carry a little blue; they are neutrals, not blues. The old
  // canvas and its panels were near-black navies: those are paper, whatever
  // tint they carry. Only a clearly tinted dark panel becomes a wash.
  if (c < (l < 0.22 ? 0.05 : l < 0.35 ? 0.03 : 0.045)) {
    if (l < 0.24) return ROLES.paper.hex;
    if (l < 0.34) return ROLES.paperUnder.hex;
    if (l < 0.45) return ROLES.rule.hex;
    if (l < 0.58) return ROLES.ruleStrong.hex;
    if (l < 0.72) return ROLES.ink3.hex;
    if (l < 0.86) return ROLES.ink2.hex;
    return ROLES.ink.hex;
  }
  const f = FAMILIES[family(h)];
  if (l < 0.34) return f.wash;
  if (l < 0.5) return f.soft;
  if (l < 0.82) return f.main;
  return f.deep;
}

// ── Colour used as text ──────────────────────────────────────────────────────
// A soft or bright tone that works as a line or a fill is unreadable as small
// lettering on paper. Where a colour is typed on text, it takes the deep tone
// of its family (at least 4.5:1 on paper); neutrals never go lighter than ink-3.
const TEXT_TONE = new Map([
  [ROLES.blueSoft.hex, FAMILIES.blue.deep], [ROLES.blueWash.hex, FAMILIES.blue.deep],
  [ROLES.pink.hex, ROLES.pinkDeep.hex], [ROLES.pinkWash.hex, ROLES.pinkDeep.hex], [FAMILIES.pink.soft, ROLES.pinkDeep.hex],
  [ROLES.amber.hex, FAMILIES.amber.deep], [ROLES.yellow.hex, FAMILIES.amber.deep], [FAMILIES.amber.wash, FAMILIES.amber.deep],
  [ROLES.green.hex, FAMILIES.green.deep], [ROLES.greenSoft.hex, FAMILIES.green.deep], [ROLES.greenWash.hex, FAMILIES.green.deep],
  [ROLES.red.hex, FAMILIES.red.deep], [ROLES.redSoft.hex, FAMILIES.red.deep], [ROLES.redWash.hex, FAMILIES.red.deep],
  [ROLES.violetSoft.hex, FAMILIES.violet.deep], [FAMILIES.violet.wash, FAMILIES.violet.deep],
  [ROLES.rule.hex, ROLES.ink3.hex], [ROLES.ruleStrong.hex, ROLES.ink3.hex], [ROLES.paperUnder.hex, ROLES.ink3.hex], [ROLES.paper.hex, ROLES.ink.hex],
]);

/** The readable tone for a (new-palette) colour when it is used on text. */
export const textTone = (hex) => TEXT_TONE.get(hex.toLowerCase()) ?? hex;
