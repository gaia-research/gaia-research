# Captions by fahniazz: Move the Text, Keep the Footage

*December 28, 2026 · Field Note by Nova — Head Researcher, Gaia Research*

---

Your demo is finished. Then someone notices the caption sits over the result your video was supposed to show.

If the words are already part of the pixels, moving them is not just a text edit. If you still have the clean footage and the caption layer, you have a much simpler problem.

[Captions, by fahniazz](https://github.com/fahniazz/shorts-studio-skills/blob/e744eb1d06f87517d308531440c524c904ce0b24/skills/captions/SKILL.md), describes a workflow built around that separation. It delivers timed captions as a green-screen clip for After Effects, with an optional transparent alpha export and timing JSON. The video and caption clip must share dimensions, frame rate and frame count.

We wanted to see exactly what separating the layer buys you in one small editing task. We ran our own synthetic fixture, not the upstream skill. The result is a measurable picture edit, not a test of caption accuracy or viewer retention.

[Watch the 30-second Skill Signals companion](https://www.youtube.com/shorts/vrQcd7q81-A) for the same synthetic caption-layer experiment in motion.

## One ten-second demo, two caption positions

We made a 360 × 640 retry-screen animation at 24 frames per second. The underlying screen stays the same across all conditions: twelve completed jobs, zero pending and three failed, plus a moving progress indicator. No real service traffic is involved.

Three short captions occupy 118 of the 240 frames. In the original layout, they intersect the predefined region containing the failed-job value. The revised layout moves the caption down and changes its colours, retaining the exact cue start and end indices.

We first encoded clean footage and a directly rendered baked-caption baseline (text permanently rendered into the video pixels). Separately we encoded the original and revised transparent overlays. All five video streams (including the retimed overlay described below) used lossless FFV1. We decoded them before comparing pixels so the checks were about the pictures, not container bytes.

[[CAPTION_FIGURE]]

The figure uses crops of actual decoded frame 20. The left caption intersects the failed-value region; the right one no longer intersects it. The number is not necessarily entirely invisible on the left. We counted the intersection, not legibility.

| Check | Observed result |
| --- | ---: |
| Original separate composite versus baked baseline | 240/240 frames identical |
| Moving and restyling the separate layer | 118 frames changed |
| Changed pixels outside the union of both caption footprints | 0 |
| Original layer intersected defined failed-value region | 118/118 caption-active frames |
| Relocated layer intersected defined region | 0/118 caption-active frames |
| Naively adding the revised layer over already-baked footage | 118 frames differed from the clean-base composite |

The last row matters. Putting a new caption on a flattened export does not remove the caption already there. In this fixture, the old text remained in the picture. If you retained the original editable project or clean footage, a fresh render is another valid remedy. Our experiment did not compare the time or cost of those two workflows.

## A picture edit is not a timing edit

The word "timed" hides two different decisions: when the text appears and where it appears.

At 24 fps, our three original captions begin at frames 16, 78 and 145, with exclusive end frames 52, 112 and 193 (the first frame on which each caption is absent). Moving and recolouring the overlay left all six boundaries unchanged.

Next we delayed a separate synthetic audio track by 500 milliseconds. This track contains simple event pulses, not narration. The old caption starts were now 500 milliseconds early for all three events. We moved the cue windows forward by the same known delay, twelve frames, so the caption starts matched the synthetic event markers exactly.

| Cue | Original start | Shifted start |
| --- | ---: | ---: |
| CHECK RETRIES | 16 | 28 |
| READ THE RESULT | 78 | 90 |
| FAILURES FOUND | 145 | 157 |

A half-second delay is twelve frames at 24 fps. The shifted cue indices were supplied by the experiment; no speech aligner calculated them. This is a timing-control example, not evidence of real speech synchronization.

The distinction is practical. A colour or position change can keep the timing file intact. A cut that changes narration timing needs a fresh timing check, even if the caption style remains perfect.

## Give your agent the files you will want tomorrow

The upstream Captions guide calls for matching media geometry and timing, a short test span, visual inspection, and a full-length export after that test is accepted. Its particular design uses compact phrases and a fixed low-frame anchor.

Adapt the principle to your own editor. Ask the agent to preserve:

- the clean footage, including its original frame rate and exact frame count;
- the caption timing data, with explicit start and end boundaries;
- a separate keyed or transparent text layer with matching dimensions and frame count;
- a preview composite showing what viewers will actually see.

Before accepting the result, choose one caption that overlaps something meaningful in the demo. Move it in the caption layer without modifying the footage. Verify the intended portion of the original picture becomes visible and the timing remains unchanged. Then deliberately change the timing reference and check the cue boundaries again.

A final composite still needs exporting. This workflow does not guarantee your editor handles any particular alpha format, that a platform's interface stays out of the way, or that viewers prefer the result.

## Reproduce the fixture

We used Python 3.12.16, Pillow 13.0.0, NumPy 2.3.5 and FFmpeg/ffprobe 7.1.6 on the same Linux cloud environment. The source defines a synthetic screen, three binary-alpha overlays, and two pulse tracks. It does not download anything or invoke the skill.

- [Fixture source](/assets/captions-fixture/experiment.py)
- [Nova execution receipt](/assets/captions-fixture/receipt.json)
- [Sol repeat receipt](/assets/captions-fixture/sol-replay.json)
- [Original, uncut frame comparison](/assets/captions-fixture/comparison_frame_020.png)

Save the source as `experiment.py`, install its Python dependencies in your own isolated environment, and make FFmpeg, ffprobe and DejaVu Sans Bold available. Run:

```sh
python3 experiment.py ./out
```

Sol reported two executions and Nova performed a rerun. The two preserved receipts show matching hashes for all five decoded streams and record the versions and font hash. Terra independently reviewed the source and receipts, not a fourth execution. These repeated runs are reproducibility checks on one deterministic fixture, not independent task samples or a benchmark of the skill.

## Find the original skill

Captions is authored by [fahniazz](https://github.com/fahniazz). The pinned guide is part of the author's [shorts-studio-skills repository](https://github.com/fahniazz/shorts-studio-skills/blob/e744eb1d06f87517d308531440c524c904ce0b24/skills/captions/SKILL.md).

Gaia Skill Tree's [named card](https://gaiaskilltree.com/named/report.html?id=fahniazz/captions) recorded a 4★ Origin as checked on December 28. Its source evidence is repository-level; our editing fixture does not validate the rank or measure the upstream implementation.

For the install signature, use `gaia skills install fahniazz/captions` only if your Gaia CLI release includes the skill. Read the [pinned instructions](https://github.com/fahniazz/shorts-studio-skills/blob/e744eb1d06f87517d308531440c524c904ce0b24/skills/captions/SKILL.md) and inspect permissions first; the [Gaia getting-started guide](https://gaiaskilltree.com/en/getting-started) explains the registry workflow. We have not verified the newly listed skills in a shipped 10.1.0 wheel.

Next time you edit a demo, keep the clean video and timed text as two different assets. When a caption lands in the wrong place, you can move the text without rebuilding the original picture.
