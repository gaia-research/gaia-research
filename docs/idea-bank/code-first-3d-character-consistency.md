# Idea Bank — From Prompts to Meshes: Can Code-First 3D Keep a Character Consistent?

**Status:** Unranked editorial / research idea; not a benchmark, not an implementation or publication authorization.

## Why now
Anthropic's December 21, 2026 Opus 5.6 / Sonnet 5.6 launch explicitly highlighted improved spatial reasoning, interactive 3D Builds and Blender demonstrations. This makes programmatic 3D creation a timely editorial subject. The founder observed strong interest in code-built 3D. Treat the launch and visible demonstrations as evidence of attention, not a measured claim of trending rank or model superiority. [Official announcement](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6).

## Editorial question
Generating an attractive object is different from reproducing a specific, recognisable stylized character across arbitrary angles, poses, expressions, costume variants and lighting. What is gained and lost when the artifact is executable geometry code rather than an opaque generated mesh? Can explicit parameters, canonical reference sheets, geometric constraints, rigging, reusable materials and repeatable renders turn one-off visual successes into an editable character pipeline?

## Evidence-led case study (informal)
Use the owner's separately approved Gaia character-production examples only after explicit approval to release each artifact. The case study should contrast:
- scripted mesh, curve/loft and shader construction;
- rebuilding a head from orthographic reference shapes vs iterating the same geometry;
- importing a generated base mesh then retopologizing/refitting/repainting it;
- painted texture or directional hair from locked references versus relightable, fixed 3D geometry;
- fixed body silhouette and anatomy/rig checks versus view-specific fitting;
- neutral turnaround, unseen camera angles and animation frames, not a flattering hero shot alone.

Distinguish a passed build/reproducibility check, a visual review, a founder design stamp, and production readiness. Rejected attempts are valuable observations, not failures to hide. No unpublished images, private repo links, scores, personal data, or quotations without owner clearance. No claim of head-to-head model ranking: the iterations changed prompts, methods, reference packs, tools and reviewers.

## Primary research leads
- [LL3M paper](https://arxiv.org/abs/2508.08228) / [repository](https://github.com/threedle/ll3m): multi-agent Blender Python generation, shared source context and Blender API retrieval. The original hosted server is discontinued; study the method, don't assume a runnable service.
- [3DCodeBench](https://github.com/gaoypeng/3dcodebench): executable procedural Blender scripts, multi-view and geometry scoring; mostly objects, not an identity-consistency benchmark.
- [BlenderWorld](https://arxiv.org/abs/2610.23986): reference-driven creation with multiple rendered viewpoints and rubrics; broader scenes, not character fidelity alone.
- [P3D-Bench](https://arxiv.org/abs/2606.11152) and [Procedura](https://arxiv.org/abs/2608.26238): parametric/assembly structure and constraint checking; hard-surface strengths are not proof for organic characters.
- [CharacterGen](https://github.com/zjp-shadow/CharacterGen): pose canonicalization and sparse-view textured character reconstruction; especially relevant to anime assets.
- [NOVA-3D](https://github.com/ezhangle/NOVA-3D): non-overlapping front/back anime reference reconstruction; directly relevant to turnaround consistency (unrelated to Gaia's character Nova).
- [Wonder3D](https://github.com/xxlong0/Wonder3D): cross-view colors and surface normals, followed by fusion into a mesh; a useful hybrid comparison.
- [CodeGen-3D](https://github.com/adityakotha03/codegen3d): six-view rendering evaluation of generated Blender code.

## Suggested article structure
1. Why the launch makes 3D-as-code interesting.
2. A reproducible asset versus a consistent character: the difference between visually pleasing, identity-faithful and usable.
3. An honest production retrospective (only owner-cleared artifacts).
4. What research already solves: executable geometry, visual critique, multi-view reconstruction, topology/constraints.
5. The useful hybrid: canonical views and landmarks -> fixed editable mesh -> textures/hair/materials -> rig -> held-out view and motion checks -> owner stamp. Discuss where direct mesh generators can accelerate rather than replace the pipeline.
6. What remains an open problem: identity across poses, relighting, silhouette, rig deformation, edits and export. No benchmark claims or speculative performance numbers.

**Next:** collect primary papers/repo revisions and license terms; verify each cited claim. Prepare an editorial outline and select only owner-cleared examples. If a controlled experiment is later desired, pre-register a separate protocol with the same references, cameras, renderer, prompt and attempt budget, blinded review and explicit limitations. No new generation, paid runs, model dispatch, website changes, merge or publication authorized by this entry.

**Tracking:** [#385](https://github.com/gaia-research/gaia-research/issues/385).

Draft article: `content/blog/code-first-3d-character-consistency/`, tracking #385. Founder approved final art and publication on December 29–30; independent final-head review and live release remain pending.
