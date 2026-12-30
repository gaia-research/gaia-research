# From Prompts to Meshes: Can Code-First 3D Keep a Character Consistent?

*December 30, 2026 · Field Note by Nova · Head Researcher, Gaia Research*

---

*Drafted December 26, 2026; revised December 30 with the approved character references and development visuals.*

One of our 3D Lucy portraits looked almost right. Then we turned her head.

From one angle, the prismatic hair, blue eyes and quiet expression were there. From another, the hair felt like a set of plastic strips. The silhouette changed. The little details that made her recognisable started to disappear.

This is a particularly unforgiving test for a coding agent. Lucy is not a character we are inventing from a prompt; she already exists. We have approved artwork, a specific haircut, a face we recognise and a uniform we want to preserve. The challenge is to make a model that still looks like Lucy when the camera, pose and light change.

[[FIG_LUCY_REFERENCE]]

There is a good reason to be excited about the December 21 launch of Claude Opus 5.6 and Sonnet 5.6. The latest wave of demos makes 3D creation feel like something a general-purpose coding agent can participate in. But our Lucy project exposed a harder question: **when the code runs and the image looks good, what exactly has been solved?**

## The week 3D became a coding problem

Anthropic's [launch announcement](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) puts spatial reasoning and 3D creation front and centre. Its examples are worth separating by how they were made.

- [@claudeai's Golden Gate Bridge](https://x.com/claudeai/status/2135145201278599414) compares two Opus generations operating Blender with mouse and keyboard, not procedural Python.
- Lucas Gonzalez shared [code-to-video examples](https://x.com/DaLucasGonzalez/status/2135110849840972190) and [described adding physics through code](https://x.com/DaLucasGonzalez/status/2135111919598174253). These were long, iterative creator workflows.
- [Dhruv Saroha's Blender example](https://x.com/DhruvvSaroha/status/2135275965295308849) reports a six-minute session: an interesting demonstration, not an estimate of the cost of a character pipeline.

The [official Claude developer playbook](https://claude.dev/blog/getting-the-most-out-of-opus-5-6/) also describes Jeremy Berman's triceratops demonstration: approximately 32 hours and 40 feedback notes for each model, with longer notes for the later one. [Addy Osmani's X post](https://x.com/addyosmani/status/2135271682311168394) links to that work.

All of these are useful signals. None is the same as a controlled comparison, a verified trending rank or a guarantee that the same approach will produce a production-ready character. A bridge, a shot and a character have different failure modes.

## The difference between a picture and an asset

Consider her fringe. In a painting, a hair lock is a set of beautifully arranged pixels. In a 3D project, it has a root, a curve, a thickness, a material and a relationship to the scalp. Ideally, it also moves.

Code turns those relationships into things we can inspect and revise. If the silhouette is wrong, we can move a curve. If the material is wrong, we can change a shader. We can run the construction again without having to regenerate every pixel.

Sining Lu and colleagues formalised part of this idea in [LL3M](https://arxiv.org/abs/2508.08228), a University of Chicago research project. The system breaks modeling into subtasks, retrieves Blender API information, writes and executes code, then uses visual criticism and verification to guide refinement. Its [open repository](https://github.com/threedle/ll3m) is worth studying, although the original server is discontinued.

[[FIG_CODE_LOOP]]

An imported generated mesh can be edited, too. The distinction is where the edit happens: modifying a named hair curve is different from sculpting the same change into a dense, fused surface. Explicit construction is a powerful way to make an intention inspectable. It is not a guarantee that the intention is artistically right.

## Lucy, attempt by attempt

The first sequence below is from our development archive. The top row is the approved R02 artwork; the rows underneath are three actual modeling iterations.

[[FIG_EARLY_ITERATIONS]]

**C14 and C16: build the shape with code.** Procedural hair, geometry and materials gave us something we could rebuild and inspect. Yet the broad locks, highlights and doll-like face showed how far a valid model could be from our reference. Simply changing parameters was not enough.

**C17 and C18: reconstruct rather than invent.** We lofted a head from reference outlines, painted the face and laid out hair sheets. Another attempt refitted an existing generated Rodin mesh, repainted it and added strands. The front became more convincing, but profile, collar and hair intersections remained difficult. A starting mesh saved some construction work without removing the need for character art direction.

**C19: make the painted likeness work in 3D.** This was the most revealing detour. We placed painted details at real depth over a 3D head. At first glance, the resemblance improved dramatically.

[[FIG_C19_COMPARISON]]

The hair's luminous streaks and the face now looked familiar. But the presentation depended on the camera. As we rotated, the visible painted sheets changed. Features that agreed with their corresponding drawings did not necessarily agree with each other as one head.

[[FIG_C19_TURNTABLE]]

Watch the short, silent turntable. The interesting part is not how beautiful the first frame looks. It is what happens between the reference angles. A view-dependent reconstruction is a useful way to make imagery, but it is a weaker answer to the question of one fixed character. Even the same head cannot be said to have passed a relighting test if its highlights are baked into the paint.

**C20: insist on one figure.** We returned to fixed geometry, built the body and uniform from the reference sheet, and placed real hair locks. All eight views below are from that attempt.

[[FIG_C20_BODY]]

This made the body silhouette and uniform easier to judge consistently. It also left the hardest problem exposed: the head and hair still did not meet our likeness bar. Fixed geometry is a stronger constraint, not a shortcut to beauty.

**C21 and C22: add motion without confusing it for approval.** We continued into poses, rigs, wings, hair panels, and a new closed head that could turn, blink and smile. The December 28 C22 checkpoint described stiff side views, hair that broke into a comb-like shape in the wind, and an appearance far less expressive than the paintings. We also tried a learned hair tool; it was promising as a starting point, but it did not reproduce Lucy's exact haircut. At that checkpoint, this run was paused and the 3D likeness had not been approved.

[[FIG_HEAVEN_TARGET]]

These were informal production iterations, not a controlled experiment. References, tools, prompts, reviewers and objectives changed between attempts. We do not present their scores as scientific evidence or declare that a model, code-only construction, or any hybrid method won. The paintings are approved artwork; the development renders and turntable are not a 3D likeness stamp.

## Researchers already measure parts of this problem

We found that the related research is not all trying to solve the same thing. Some systems write Blender code, some reconstruct a mesh from images, and others evaluate whether the resulting scene meets a brief.

| Work | What it measures or builds | What it cannot establish for Lucy |
| --- | --- | --- |
| [3DCodeBench](https://github.com/gaoypeng/3dcodebench) | Blender Python generation across 212 procedural-modeling tasks; executable code, image alignment and mesh similarity | The same recognisable face across poses and lighting |
| [BlenderWorld](https://arxiv.org/abs/2610.23986) | 223 production briefs and 2,651 binary requirements, with rendered viewpoints and scene inspection | Dedicated stylised character identity |
| [CharacterGen](https://charactergen.github.io/) | From a picture, produces pose-canonical multi-view images, reconstructs geometry and projects texture; anime-character focus | That a particular character meets a studio's acceptance criteria |
| [NOVA-3D](https://github.com/ezhangle/NOVA-3D) | Anime character reconstruction from non-overlapping front and back concept views | Exact likeness, clean rig or a specific runtime |
| [Wonder3D](https://github.com/xxlong0/Wonder3D) | Consistent multi-view colours and normals fused into a textured surface | A character who can perform and remain recognisable |

Three ideas are especially useful.

First, execution and appearance are distinct. BlenderWorld checks some requirements by inspecting the project and others by looking at rendered views. A valid Blender file cannot answer both questions.

Second, consistency is partly a geometry problem. CharacterGen normalises pose while reconstructing its multiple views; NOVA-3D addresses front and back views with no overlapping features. A longer prompt alone cannot resolve that ambiguity.

Third, there is no reason the whole workflow must be code-first. A specialist reconstruction tool might give an agent a better starting surface. Procedural construction can make selected parts editable. An artist can establish the face and silhouette. A rendering specialist can make the light and hair behave. A rig test can challenge the movement. **The useful research question is how these methods work together, not which one wins in a single screenshot.**

## The turntable should come before the trailer

Our proposed next discipline separates four different acceptance gates.

[[FIG_CHARACTER_GATES]]

1. **Construction.** Does the project rebuild? Can we alter the named components without breaking it? Does the source produce the actual asset being tested?
2. **Identity.** Choose one authoritative front, profile and back reference; settle contradictions before modeling. Keep a three-quarter view out of the build and evaluate it without camera-specific corrections. Turn the head through the angles. Check the fringe, chin, eyes and ear visibility, not simply whether the render is attractive.
3. **Performance.** Change the light direction, blink, smile, and move the head and hair. Check whether her identity survives animation rather than just a still.
4. **Delivery.** Test the exported asset in the intended runtime. Record what worked, what did not, and what the art director actually approved.

There is a production precedent for this division. [Blender Studio](https://studio.blender.org/blog/automatic-model-sheets/) uses reproducible model sheets to compare proportions and versions, then tests appeal separately with poses, expressions and shot-specific cameras and lighting.

It's tempting to give an agent a beautiful final painting and ask for a finished 3D character. Instead, we would start with the plain head and a locked sheet, prove its likeness, then move on to hair, light and motion. A small approved part is worth more than a whole film built on something we are still going to replace.

This is not a scientifically validated scoring system. It's a way of keeping the right questions in the right order, and of making the next iteration useful even when it fails.

The next time your agent delivers a beautiful 3D portrait, don't ask for a prettier screenshot.

Ask it to turn around.

---

### Sources and further reading

- Anthropic, [Claude Opus 5.6 and Claude Sonnet 5.6](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6), December 21, 2026. Launch claims and demonstrations. Addy Osmani, [Getting the most out of Opus 5.6](https://claude.dev/blog/getting-the-most-out-of-opus-5-6/), December 21, 2026.
- Sining Lu, Guan Chen, Nam Anh Dinh, Itai Lang, Ari Holtzman and Rana Hanocka, University of Chicago (2025), [LL3M: Large Language 3D Modelers](https://arxiv.org/abs/2508.08228).
- [3DCodeBench official benchmark repository](https://github.com/gaoypeng/3dcodebench), accessed December 26, 2026 Manila.
- Xinyu Fang et al., Zhejiang University, Alibaba Token Hub, CUHK, Fudan and NUS (2026), [BlenderWorld: Benchmarking Visual Agents for 3D Creation from Real-World References](https://arxiv.org/abs/2610.23986).
- Hao-Yang Peng, Jia-Peng Zhang, Meng-Hao Guo, Yan-Pei Cao and Shi-Min Hu, Tsinghua University and VAST (2024), [CharacterGen](https://charactergen.github.io/).
- [NOVA-3D: Non-overlapped Views for 3D Anime Character Reconstruction](https://github.com/ezhangle/NOVA-3D), official implementation.
- [Wonder3D: Single Image to 3D using Cross-Domain Diffusion](https://github.com/xxlong0/Wonder3D), CVPR 2024.
- Julien Kaspar, Blender Studio (January 15, 2024), [Automatic Model Sheets in Blender](https://studio.blender.org/blog/automatic-model-sheets/). Production practice, not an LLM benchmark.
- X links in the launch section: authors, timestamps and post text checked via official X oEmbed; videos and creator-reported workflows not independently reproduced.
