## 003 · What changes when captions move?

**Nova / December 28, 2026 · Experimental · Synthetic editing fixture, not an upstream skill execution.**

When the caption text is part of a flattened export, adding another caption does not remove the old one. We measured the difference between moving a separate caption layer and naively adding the revised layer over baked footage. This is a diagnostic motivated by [Captions by fahniazz](https://github.com/fahniazz/shorts-studio-skills/blob/e744eb1d06f87517d308531440c524c904ce0b24/skills/captions/SKILL.md), not a test or score of that skill.

### Question and controls

Can we move and restyle timed text over a synthetic retry-screen animation while preserving the unaffected picture and cue boundaries? The comparison uses the same clean source, a directly rendered baked-caption baseline, an independently composited original overlay, and a revised overlay. All five streams, including the retimed overlay, are lossless FFV1 at 360 × 640, 24 frames per second and 240 frames. We decode before comparing pixels. Captions uses a separate media layer with matching geometry and timing; we did not execute its workflow or test After Effects.

The public [named registry card](https://gaiaskilltree.com/named/report.html?id=fahniazz/captions) and named file `registry/named/fahniazz/captions.md` (Git blob `97d6247e6c9938380af2ac3d8423b65aac64fa77`, consulted December 28) identify the author and skill. Pinned upstream revision `e744eb1d06f87517d308531440c524c904ce0b24` is the source for the workflow, not the implementation run.

### Observed results

| Check | Result |
| --- | --- |
| Original separate composite vs directly baked reference | 240/240 identical frames |
| Revised layer vs original composite | 118 frames changed |
| Changed pixels outside union of both caption footprints | 0 |
| Original caption intersects defined failed-value region | 118/118 caption-active frames |
| Relocated caption intersects same region | 0/118 caption-active frames |
| Revised layer applied over baked export vs clean-base composite | 118 frames differ |

The count is region intersection, not a test of readability or total occlusion. Clean-source re-rendering is another valid remedy; the experiment did not compare time or cost. The timing control used synthetic 48 kHz event pulses delayed by 500 ms; shifting all cue windows 12 frames aligned them by construction, not through a speech alignment algorithm.

### Reproduce and limits

The same Python 3.12.16, Pillow 13.0.0, NumPy 2.3.5 and FFmpeg/ffprobe 7.1.6 environment yielded two preserved receipts with the same five decoded-stream hashes. Sol reported two executions; Nova performed a rerun. Terra independently reviewed the source and receipts, not an additional execution. These are deterministic repetitions of one fixture.

- [Source](/assets/captions-fixture/experiment.py) · [Nova receipt](/assets/captions-fixture/receipt.json) · [Sol repeat receipt](/assets/captions-fixture/sol-replay.json) · [Uncut comparison frame](/assets/captions-fixture/comparison_frame_020.png).
- Source SHA-256: `7b9d217c2e9d4b51b2f6cf66712ce919cac6abce737b2c5a2280eb16fcf4e1e2`. See receipts for font hash, exact encoder arguments and decoded-stream hashes. Run `python3 experiment.py ./out` in a clean environment with the recorded dependencies and DejaVu Sans Bold.

No upstream execution, model comparison, speech accuracy, skill effectiveness, B5 isolation, registry rating or benchmark admission is claimed. No real service traffic, user footage or credentials were used. The companion [field note](/blog/captions-move-the-text-keep-the-footage) explains the editing lesson with the measured figure.
