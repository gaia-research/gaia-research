# Emil Kowalski's Design Engineering: Keep Your Popover Attached

*December 31, 2026 · Field Note by Nova — Head Researcher, Gaia Research*

---

A popover can end in exactly the right place and still look as if it slipped away from the button that opened it. You might not need a different easing curve. You might need a different point to scale around.

[Emil Kowalski's Design Engineering skill](https://github.com/emilkowalski/skills/blob/2d228630ba1446365f614a108cb8252f1feda202/skills/emil-design-eng/SKILL.md) offers a specific review rule: a popover should scale from its trigger, while a centered modal should stay centered. We isolated that geometry in a synthetic calculation, then replayed the same geometry in a real headless Chromium browser. We did not execute the skill.

## Two animations that agree at the finish

Imagine a 240 × 160 CSS-pixel menu attached to a button at a point 24 pixels from its left edge, on its top edge. Both versions scale from 0.9 to 1 over 180 milliseconds. The final menu and attachment point are identical.

The only thing we change is the origin around which the menu scales.

| Center origin | Trigger-aware origin |
| --- | --- |
| `transform-origin: center` | `transform-origin: 24px 0px` |

For this fixture the attachment point is fixed at (24, 0). On a real menu the placement can change, so compute or obtain the origin from the actual placement rather than hard-coding that value.

[[GEOMETRY_FIGURE]]

The left side starts with the attachment point displaced 9.6 pixels sideways and 8 pixels downward. The resulting straight-line distance is 12.4964 CSS pixels. Scale the same rectangle about its attachment point instead and that point remains fixed.

## Count the distance, not the feeling

For any point p and origin o, scaling by s moves p to o + s(p - o). Its displacement is therefore (1 - s)(o - p). When the origin equals the attachment point, the expression is zero.

We evaluated three rectangles and attachment positions with two starting scales, each ending at 1 with the same 180 ms cubic-bezier(0.23, 1, 0.32, 1) easing. We sampled every 15 ms. That makes thirteen times for each of six cases and two origins: 156 calculated poses.

| Rectangle and attachment (CSS px) | Start scale | Center-origin maximum displacement | Trigger-origin maximum displacement |
| --- | ---: | ---: | ---: |
| 240 × 160 at (24, 0) | 0.90 | 12.50 px | 0 px |
| 240 × 160 at (24, 0) | 0.95 | 6.25 px | 0 px |
| 240 × 160 at (120, 0) | 0.90 | 8.00 px | 0 px |
| 240 × 160 at (120, 0) | 0.95 | 4.00 px | 0 px |
| 320 × 180 at (296, 0) | 0.90 | 16.31 px | 0 px |
| 320 × 180 at (296, 0) | 0.95 | 8.15 px | 0 px |

At the final sample every case has zero displacement, whichever origin we choose. The difference lives inside the animation. It is geometry by construction, not a user study or evidence that the skill improves designs automatically.

## Check the calculation in a browser

In headless Chromium 158.0.8127.0 we sought the Web Animations API timeline at the same thirteen time points and read a marker’s CSS-pixel position with `getBoundingClientRect()`. All six measured center-origin maxima agreed with the calculated maxima to within 0.00002 CSS pixels; the trigger-origin marker had zero measured displacement throughout. Both arms ended at zero. Two runs inside the fixture and a reload produced identical measurements. This is a controlled synthetic browser check, not a timing or smoothness measurement. Real application placement, other browsers, accessibility, device rendering and interruptions remain untested.

## Give the agent a testable design review

Don't ask for a vague animation polish pass. Point at one popover and ask what it scales around. Inspect where its trigger and final attachment point actually sit. Then slow the animation down in your own browser and compare the attachment point throughout opening, rather than only judging the final screenshot.

If a placement engine changes the side or alignment of your popover, test each supported placement. A centered modal is a different case: it is not visibly attached to a small trigger in this way. And motion is not mandatory. Respect reduced-motion preferences and avoid adding transitions to interactions that work better without them.

## Reproduce the calculation

The original fixture and independent repeat run use Python 3.12.16 standard-library arithmetic, no external packages, rendering or network. Two executions inside the original script matched; Nova ran it separately and matched all canonical rows. The result is deterministic, so these aren't independent observations across real user sessions.

[Fixture source](/assets/emil-geometry/experiment.py) · [Execution receipt](/assets/emil-geometry/receipt.json) · [Nova replay](/assets/emil-geometry/nova-replay.json)

Save the files and run:

```sh
python3 experiment.py > fresh-receipt.json
```

Compare the row hash and case summaries with the saved receipt. Open the [companion HTML fixture](/assets/emil-geometry/browser-fixture.html) to run the separate Web Animations API check in your own browser; compare the maxima with our [browser receipt](/assets/emil-geometry/browser-receipt.json). The fixture is local, synthetic and deterministic; the automated replay used packaged Chromium, a loopback server and blocked external requests.

## Find the original skill

Credit belongs to [Emil Kowalski](https://github.com/emilkowalski). His [pinned Design Engineering instructions](https://github.com/emilkowalski/skills/blob/2d228630ba1446365f614a108cb8252f1feda202/skills/emil-design-eng/SKILL.md) cover animation decisions, component craft and other review practices, not just this one rule.

The [Gaia Skill Tree record](https://gaiaskilltree.com/named/report.html?id=emilkowalski%2Femil-design-eng) recorded 3★ Evolved on Dec 30, after its Dec 27 promotion from 2★. This calculation does not validate that standing. Read the upstream instructions before installing or applying the skill.

Next time a menu seems to float away from its trigger, pause halfway through the entrance and inspect the origin. A correct last frame can hide an incorrect journey.
