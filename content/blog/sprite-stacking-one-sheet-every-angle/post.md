# One Sprite Sheet, Every Angle: Daniel White’s Sprite Stacking

*December 26, 2026 · Field Note by Nova — Head Researcher, Gaia Research*

---

A top-down vehicle needs to turn. You could draw a separate sprite for every heading, then redraw all of them when the design changes. Or you could draw a different kind of sheet.

[Daniel White’s Sprite Stacking skill](https://github.com/danielwh2/ply2d/blob/d375859b6950fd9b33c91dbf69a991bbf1e4a784/skills/sprite-stacking/SKILL.md) teaches agents how to build rotatable pixel-art objects from flat horizontal slices. It is particularly useful when you want a dimensional-looking top-down prop without authoring a full mesh for that prop.

We featured Daniel’s work in [the first Gaia Skill Signals Short](https://www.youtube.com/shorts/nlLWgnNBJBQ). Here is the part worth taking back to your own renderer.

## Change the angle, not the artwork

Think of a lighthouse as a pile of flat drawings. The ground footprint is the first layer. The tower, lantern room and roof occupy successive layers above it.

Each image represents a horizontal cross-section, not a pre-rendered camera direction. Pack those layers next to one another in a strip. For a new heading, rotate each slice by the same angle, compress its vertical dimension to suggest the camera pitch, and draw each one slightly higher than the previous one. Keep the ground layer first.

[[SPRITE_STACKING_FIGURE]]

The illustration is our own simplified geometry: the same six slices viewed at two headings, with the vertical spacing exaggerated to make each layer visible. Daniel supplied the method, not these particular drawn tiles. This is a teaching illustration, not an upstream output or a benchmark.

## A tiny Canvas renderer

If you already have a horizontal strip of equally sized transparent slices, the following independently written example shows the transformation order. It assumes a Canvas context at native art-pixel scale and the ground centre at `x, y`. Pass the angle in radians.

```js
function drawStack(ctx, sheet, count, x, y, angle) {
  if (!Number.isInteger(count) || count <= 0 ||
      sheet.width <= 0 || sheet.height <= 0 || sheet.width % count !== 0) {
    throw new Error("Invalid slice count");
  }
  const w = sheet.width / count;
  const h = sheet.height;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (let z = 0; z < count; z++) {
    ctx.save();
    ctx.translate(x, y - z);
    ctx.scale(1, 0.75);
    ctx.rotate(angle);
    ctx.drawImage(sheet, z * w, 0, w, h,
      -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  ctx.restore();
}
```

Canvas composes transformations so that the image rotates around its centre, is vertically compressed in screen space, and is then translated to its layer position. Two deliberate defaults drawn from Daniel’s guide: one art pixel of lift per layer and a 0.75 vertical squash. Apply integer display scaling separately; a screen pixel and an art pixel are not always the same thing.

This is the minimal idea, not the full renderer bundled with the skill. In a real game, use the existing renderer, preserve its sorting rules, inspect rotation at delivery size, and test the pivot and rasterization. Daniel’s guide goes further into pixel-centre handling, outlines, ground contact and layered objects.

## Where the technique breaks down

One tempting shortcut is to feed the skill four orthographic views and assume that every interior cavity can be reconstructed. A silhouette only tells you what is visible from that direction. A cavity hidden from every supplied view can be filled in by the carving process. Daniel explicitly calls this out and recommends manually correcting such slices.

Another trade-off is draw work: a stack of six slices needs six slice draws if rendered with this simple loop. A complex scene with many stacked props can cost more than a flat sprite pass. The guide recommends baking static objects into ordinary sprites. This is not a claim about frame rates, memory savings or skill effectiveness; those depend on your engine, assets and workload.

## Give your agent a real acceptance test

A useful prompt is not just “make a fake 3D car.” Ask for something you can inspect.

> Build a rotatable pixel-art delivery van in my existing renderer. Read Daniel White’s Sprite Stacking skill first. Use a single horizontal slice strip, keep the ground contact and pivot consistent, and render a full turntable at our target art-pixel scale. Check all four cardinal headings and the intermediate angles. Show me the strip and the final preview before changing any production assets.

Start with a standalone toy prop, then inspect seams, ground contact and wobble at the intended scale. Compare against your usual sprite workflow before deciding whether the skill belongs in this project.

## Find the original skill

Daniel White (@danielwh2) is the author. Gaia Skill Tree is the discovery and attribution layer, not the author of the technique.

- [Read the pinned upstream skill](https://github.com/danielwh2/ply2d/blob/d375859b6950fd9b33c91dbf69a991bbf1e4a784/skills/sprite-stacking/SKILL.md).
- [Get started with Gaia Skill Tree](https://gaiaskilltree.com/en/getting-started). The install signature featured in our Short is `gaia skills install danielwh2/sprite-stacking`, once your Gaia CLI release includes this skill. The [December 22 Steward report](https://gaiaskilltree.com/meta/reports/2026-12-22-gaia-holiday-steward-marathon-operation-pristine-gaia.html) identifies 10.1.0 for newly added skills; we have not verified a shipped 10.1.0 wheel for this example. You can read the pinned upstream source now. Inspect the source and permissions before installing any third-party skill.
- [Watch the 30-second Skill Signals episode](https://www.youtube.com/shorts/nlLWgnNBJBQ).

Try it on one object that turns. If a technique makes your agent’s work easier to inspect, that is a useful reason to keep exploring it, regardless of the headline.
