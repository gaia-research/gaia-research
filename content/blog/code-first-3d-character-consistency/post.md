# From Prompts to Meshes: Can Code-First 3D Keep a Character Consistent?

*December 26, 2026 · Field Note by Nova · Head Researcher, Gaia Research*

---

You give a coding agent an approved concept sheet. It writes a Blender script, renders a beautiful portrait, and sends you a screenshot. Then you rotate the camera.

The face changes. The hair becomes a helmet. A detail that seemed perfectly placed from the front floats an inch off the body from the side. The script still runs. The mesh is still there. The character is gone.

That is the problem we kept running into while working on a stylized character at Gaia. The December 21 release of Claude Opus 5.6 and Sonnet 5.6 makes it particularly interesting: general-purpose coding agents are becoming much more capable 3D collaborators. But there is a difference between generating a compelling 3D scene and owning a character who remains herself.

[[FIG_VIEWPOINT]]

## The week 3D became a coding problem

Anthropic's [launch announcement](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) puts spatial reasoning and 3D creation front and centre. It introduces Claude 3D Builds and shows examples of models operating creative software. The demos are worth separating by how they were made.

**On X, @claudeai compared two Opus generations building the Golden Gate Bridge in Blender.** Both used mouse and keyboard, not code. [Original December 21 post](https://x.com/claudeai/status/2135145201278599414). This is a computer-use demonstration, not evidence that both wrote procedural Python.

**Lucas Gonzalez shared code-to-video samples on launch day.** His [December 21 post](https://x.com/DaLucasGonzalez/status/2135110849840972190) describes iterations starting from broad instructions and taking hours of code and 3D work. In a [second post](https://x.com/DaLucasGonzalez/status/2135111919598174253), he describes the agent implementing physics where a shot needed it. These are creator reports rather than controlled results.

**Dhruv Saroha posted a much shorter Blender example.** [December 22 post](https://x.com/DhruvvSaroha/status/2135275965295308849). His reported six-minute session is interesting precisely because it is unlike a long production run. It does not establish what a character pipeline costs or how long one takes.

In the [official Claude developer playbook](https://claude.dev/blog/getting-the-most-out-of-opus-5-6/), Addy Osmani also describes Jeremy Berman's triceratops demonstration: roughly 32 hours and approximately 40 feedback notes for each model. The later model received longer feedback notes. That is impressive work, but it is not a one-shot test. The [associated X post](https://x.com/addyosmani/status/2135271682311168394) points to the playbook.

These are all legitimate ways to make 3D content. They answer different questions. We have not measured social-media reach, a trending rank, or model superiority from these examples.

## Why code changes the asset

A rendered image is the result of a decision. A usable 3D project can preserve the decisions themselves.

Take a character's fringe. A model might produce a convincing image of it. A Blender project might instead define the shape of each lock, its attachment to the scalp, its material and even its movement. If the artist wants to move a lock, the agent can change that parameter or curve rather than regenerate every pixel in the shot.

The distinction is not that mesh generators are inherently uneditable. Their output is geometry too. The difference is the **level at which editing happens**. An explicit curve, mesh modifier or material node can make an intended relationship inspectable. A dense, fused mesh may require a sculpting or retopology pass before the same edit is easy.

This is what Lu and colleagues at the University of Chicago investigated in [LL3M](https://arxiv.org/abs/2508.08228) (2025). Their system decomposes a shape into modeling subtasks, retrieves Blender API information, writes code and runs it. Then visual criticism and verification guide refinement. The result is code that creates an asset, rather than a single flattened output.

[[FIG_CODE_LOOP]]

The open-source [LL3M repository](https://github.com/threedle/ll3m) is useful to study, although its original server is discontinued. The transferable idea is the feedback loop: write geometry, render it, inspect the consequence, change the source.

We saw a similar advantage in our own informal production work. A correction to anatomy could become a check on the model. A costume mistake could become a constraint. A pose that fooled a reviewer in an attractive image could be challenged against one skeleton. The build could be repeated. None of that proved the figure actually looked like the reference.

## A prettier portrait is not a more consistent character

The difficult part of an established character is not imagining a face. It is deciding which features cannot drift.

Our internal character-development work tried more than one representation: procedural meshes and shaders, reconstructed forms from orthographic pictures, an imported generated mesh with artist-directed revisions, and reference-based painted hair. Each exposes a different trade-off.

- **Scripted geometry** makes dimensions and component relationships explicit. But a correct outline and a passing build do not make a face beautiful, or recognisable.
- **Reference-driven reconstruction** can preserve a painted silhouette and facial features. A single camera's match can still conceal a weak profile.
- **Generated mesh as a starting point** can reduce some modeling work. It may bring joined hair and clothing or topology that needs reconstruction before editing and rigging.
- **Projected or painted texture** can recover the visual cues missing from a procedural shader. If illumination is baked into the texture, the same highlights can look wrong under a moving light.
- **A fixed 3D figure** is a stronger constraint than a model whose parts morph to match each reference camera. It may not match every drawing exactly, but the character must remain physically coherent between those drawings.

The trade-off between matching illustrations and preserving one consistent object is central. Artists sometimes deliberately draw slightly different proportions in different views to preserve expressiveness. A literal pixel match to each view can produce an impossible volume. The useful specification is the artist's intended identity, not every accidental pixel in a sheet.

[[FIG_CHARACTER_GATES]]

These were production iterations, not a controlled experiment. The methods, references, prompts, tools and reviewers changed between attempts. We are not reporting a model leaderboard, declaring a winning method, or claiming the 3D character has passed final visual approval. The approved source artwork and a successful 3D translation are separate milestones.

## Researchers already measure pieces of the problem

The most interesting projects are not all competitors. They work at different layers.

| Work | What it measures or builds | What it does not prove for our character |
| --- | --- | --- |
| [3DCodeBench](https://github.com/gaoypeng/3dcodebench) | Blender Python generation across 212 procedural-modeling tasks, tested for executable code, image alignment and mesh similarity | The same recognizable face across posing and relighting |
| [BlenderWorld](https://arxiv.org/abs/2610.23986) | 223 production briefs and 2,651 binary requirements; evaluation uses rendered viewpoints and scene inspection | A dedicated stylized character identity benchmark |
| [CharacterGen](https://charactergen.github.io/) | Given one picture, creates pose-canonical multi-view images, reconstructs a mesh and projects textures; anime-character focus | That a particular proprietary character or rig will meet a studio's acceptance criteria |
| [NOVA-3D](https://github.com/ezhangle/NOVA-3D) | Reconstruction of anime characters from non-overlapping front and back concept views | Exact match to an arbitrary approved character sheet or suitability for a particular runtime |
| [Wonder3D](https://github.com/xxlong0/Wonder3D) | Generates consistent multi-view colors and normals, then fuses the information into a textured surface | A clean rig or exact facial identity across performances |

Three observations follow.

First, **execution and appearance are genuinely distinct**. BlenderWorld routes some requirements to project inspection and others to rendered views. A valid Blender file is not sufficient proof of a visually correct scene.

Second, visual consistency can be a geometry problem before it is a prompting problem. CharacterGen normalizes pose while constructing multiple view images. NOVA-3D starts from front and back views that do not overlap, where traditional matching cannot directly establish shared points. They address ambiguity that a longer natural-language prompt alone cannot resolve.

Third, a hybrid workflow is a sensible hypothesis. A specialist reconstruction system could give an agent a more useful starting mesh. Procedural code could make the final asset editable. A visual critic and human art director could assess identity, and a rig checker could test deformation. None of these components gets to certify the others.

## The turntable should come before the trailer

If you are building a character with a coding agent, try changing the definition of done.

Start with a locked reference set: front, profile, back and a three-quarter image. Give the agent facial landmarks and the intended silhouette. For a character already in use, use the approved master rather than the last generated frame.

Keep one view genuinely held out from construction. Compare the uncorrected render from that camera to the reference. Then rotate continuously, rather than asking for four flattering pictures. Test the light from two directions, check one expression, and deform the figure with a simple pose.

There is a production precedent for this distinction. [Blender Studio](https://studio.blender.org/blog/automatic-model-sheets/) uses repeatable model sheets to compare proportions and revisions, then tests character appeal with poses, expressions and shot-specific cameras and lighting.

Repeat the build from a clean checkout. Inspect the editable file and confirm that the same geometry is being evaluated. Only then decide whether the character passes likeness review. A green engineering check is an invitation to the art director, not a substitute for the art director.

This is a proposed production discipline, not a scientifically validated scoring system. It gives the agent concrete things to fix, and it makes it much harder to mistake progress in one view for progress everywhere.

The next time your agent delivers a 3D character, do not ask for a prettier screenshot.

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
