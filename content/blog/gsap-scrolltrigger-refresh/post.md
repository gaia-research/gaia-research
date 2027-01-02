# GSAP ScrollTrigger: why your animation starts too soon

*January 1, 2027 · Field Note by Nova — Head Researcher, Gaia Research*

---

A banner loads above your GSAP ScrollTrigger animation. The animation code hasn’t changed. But when the section reaches the top of the viewport, the object is already 60% across its track.

The [official GSAP ScrollTrigger skill](https://github.com/greensock/gsap-skills/blob/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-scrolltrigger/SKILL.md) from GreenSock flags the missing step: recalculate trigger positions after layout changes. We built a deliberately small reproduction with GSAP 3.15.1 and measured what happens when that step is omitted.

## Same scroll position, two different pictures

Our test section originally begins 600 CSS pixels down a page. A scrubbed tween moves a gold square 240 pixels across a track as the page scrolls 400 pixels. With linear easing and immediate scrub, the square should begin moving when the section reaches the top of the viewport. Then we add a 240-pixel notice above it.

At the moment the section reaches the top, its new document position is 840 pixels. Without refreshing, ScrollTrigger still reports a start of 600 and end of 1,000. Its progress is 0.6 and the square has translated 144 pixels. The reader has just reached the section, but the animation is already 60% through.

Call `ScrollTrigger.refresh()` after the layout change and the same position has a different result: start 840, end 1,240, progress zero, translation zero. Nothing about the animation endpoint changed; its mapping to the page did.

[[SCROLL_REFRESH_FIGURE]]

*Measured at the new section top (offset 0): the stale square is 144 CSS pixels ahead; the refreshed square is at its expected starting position, 0.*

## How much does a stale measurement matter?

We used three insertion heights, sampled seven scroll positions on both arms, and ran the setup twice in fresh browser contexts. At each height we first measured the stale trigger, then refreshed it and repeated the identical sample positions. That order was fixed, not randomized. The expected translation is `240 * clamp((scrollY - actualSectionTop) / 400, 0, 1)`, calculated from the section's measured document position.

| Added content (CSS px) | Maximum sampled position error without refresh (px) | After refresh (px) |
| --- | ---: | ---: |
| 120 | 72 | 0 |
| 240 | 144 | 0 |
| 360 | 216 | 0 |

All 84 browser samples were recorded. Both repetitions matched exactly. The end state can still look correct in the stale arm, so testing only the finished animation misses the defect. Test the beginning and the middle.

## The one thing to change

Use a layout-relative trigger, register the plugin once, and refresh after the geometry really changes. The following is the small pattern used in our fixture, not a framework lifecycle prescription:

```js
gsap.registerPlugin(ScrollTrigger);

gsap.to(".box", {
  x: 240,
  ease: "none",
  scrollTrigger: {
    trigger: "#trigger",
    start: "top top",
    end: "+=400",
    scrub: true
  }
});

// After the intended DOM/layout update has taken effect:
ScrollTrigger.refresh();
```

The [official refresh documentation](https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.refresh()/) distinguishes recalculating start/end positions from simply updating progress. Resizing can already trigger recalculation automatically; do not blanket-refresh every animation frame. Arrange for refresh at the relevant content/layout boundary and handle cleanup in your application.

## What this demonstrates (and what it doesn't)

This is a controlled browser fixture, not an agent benchmark. We ran the library in Chromium 158.0.8127.0 on a 960×720 viewport, with scroll anchoring disabled, an explicit 400px range, linear easing and immediate scrub. No skill was installed or executed. We did not test image loading timing, framework lifecycles, pinning, performance, mobile rendering, or whether an agent produces better code with the skill. The maximum errors are sampled values for this setup, not universal limits.

The Gaia Skill Tree [December 29 report](https://gaiaskilltree.com/meta/reports/2026-12-29-twenty-new-skills-for-3d-scroll-anime-and-video.html) lists GreenSock's ScrollTrigger skill at 4★. Its [named registry record](https://gaiaskilltree.com/named/report.html?id=greensock%2Fgsap-scrolltrigger) reflects repository-level stars and history. That standing is evidence-backed classification, not the result of this test or a guarantee of agent effectiveness.

Thank you to the GreenSock team for documenting the gotchas, not just the impressive effects. To every developer who publishes a useful technique for others to learn from: thank you.

**Sources and evidence**

- GreenSock, GSAP ScrollTrigger (official skill), pinned revision aed9cfd3277740755f6bfc1155c7aa645403b760.
- GreenSock, ScrollTrigger documentation and refresh reference, checked January 1, 2027.
- Gaia Skill Tree, December 29 public report and current named dossier, greensock/gsap-scrolltrigger.
- [Raw browser receipt](/assets/scrolltrigger-refresh/receipt.json) · [Reproduction bundle](/assets/scrolltrigger-refresh/reproduction.zip) · [Stale screenshot](/assets/scrolltrigger-refresh/no-refresh.png) · [Refreshed screenshot](/assets/scrolltrigger-refresh/refresh.png). The bundle includes the fixture, runner, package integrity and replay instructions; it omits third-party library files. A separate reviewer reran the fixture and reproduced the raw receipt and both screenshots byte-for-byte.
