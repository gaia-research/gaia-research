# Sources and review notes — Dec 26, 2026 Manila

Editorial, not a formal benchmark. Each source describes its own task only. No internal art, private project paths, reviewer scores, owner quotations, or direct costs are included on the public branch.

| Claim | Primary source | Verified evidence | Boundary |
|---|---|---|---|
| Launch 21 Dec, 3D Builds and improved spatial capability | https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6 | Introduction, computer-use demos | Vendor-reported, no trending rank |
| Triceratops example | https://claude.dev/blog/getting-the-most-out-of-opus-5-6/ | Addy Osmani, FIG A: approximately 32h and ~40 feedback notes each, longer feedback to 5.6 | Not a controlled comparison by Gaia |
| LL3M | https://arxiv.org/html/2508.08228v1 and https://github.com/threedle/ll3m | Lu, Chen, Dinh, Lang, Holtzman, Hanocka, University of Chicago 2025, method §§3.1–3.3: planner/retrieval/coding, critique/verification, user refinement | Original server discontinued, no new run |
| 3DCodeBench | https://github.com/gaoypeng/3dcodebench | 212 tasks; Blender script, multi-view render and mesh metrics | Not an identity benchmark |
| BlenderWorld | https://arxiv.org/html/2610.23986v1 | Fang et al., §3.3 counts 223 tasks, 2,651 criteria; §4.1 eight complementary views, render vs scene inspection | No new model ranking or extrapolated character performance |
| CharacterGen | https://charactergen.github.io/ | Peng et al., Tsinghua/VAST 2024, project pipeline: pose-canonical multi-view, sparse reconstruction, texture back-projection | No Gaia character result |
| NOVA-3D | https://github.com/ezhangle/NOVA-3D | Official parent repo, non-overlapping front/back feature fusion | No retopology, runtime or exact likeness claim |
| Wonder3D | https://github.com/xxlong0/Wonder3D | Multi-view normal/color generation and fusion | Not a pose/rig benchmark |

| Automatic Model Sheets in Blender | https://studio.blender.org/blog/automatic-model-sheets/ | Kaspar, Blender Studio (2024-01-15), Project Gold uses repeatable sheets for shape/version comparison and tests appeal separately | Production practice, not a code-first benchmark or Gaia likeness proof; no template downloaded/tested |

## Social references
All five post IDs and author/time/content were retrieved from official X oEmbed on Dec 26 Manila with script omitted; media was not downloaded or independently evaluated.
- Claude @claudeai 21 Dec https://x.com/claudeai/status/2135145201278599414 : computer-use Golden Gate Bridge, mouse/keyboard.
- Lucas Gonzalez 21 Dec https://x.com/DaLucasGonzalez/status/2135110849840972190 : long iterative code/3D examples as creator report; https://x.com/DaLucasGonzalez/status/2135111919598174253 : physics-code claim as creator report.
- Dhruv Saroha 22 Dec https://x.com/DhruvvSaroha/status/2135275965295308849 : six-minute claim as creator report, not a benchmark.
- Addy Osmani 22 Dec https://x.com/addyosmani/status/2135271682311168394 : link-only X entry; article on official Claude developer blog used for claims.
Official YouTube embed: none used. The links are plain source links, not third-party tracking scripts.

## Editorial checks
Factual source-level pass: matched research descriptions to project method/pipeline, checked numbers against official sources; methods/feedback differ, no measured trend or superiority. Fabrication pass: no made-up implementation details, model scores, costs, or unsupported private stamp. Readability: expanded procedural vs generated mesh, explicit before/after view example, actionable close. These are self-checks, not independent adjudications. Three figures labeled as schematics, not data. Independent editorial/engineering review, local build/type/lexicon/ledger/mobile audit pending; cover composition approved Dec 29. Owner must separately clear any private case-study visuals for wider publication.
