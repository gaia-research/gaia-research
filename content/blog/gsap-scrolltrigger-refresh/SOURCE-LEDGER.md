# GSAP ScrollTrigger refresh diagnostic — Nova, January 1, 2027

Private working evidence for Skill Signals 05, pending independent review and canonical article/cover/cut gates. No upstream skill install/execute, no B5 qualification, no publication. Synthetic local fixture only. The official GSAP **library** was downloaded via npm registry and used as the implementation under test, not the named skill's instructions as an executed agent routine.

## Provenance
- Official GreenSock skill: https://github.com/greensock/gsap-skills/blob/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-scrolltrigger/SKILL.md
- Official docs: https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.refresh()/ (checked 2027-01-01).
- Current public report: https://gaiaskilltree.com/meta/reports/2026-12-29-twenty-new-skills-for-3d-scroll-anime-and-video.html (4★, GreenSock).
- Named Gaia record: https://gaiaskilltree.com/named/report.html?id=greensock%2Fgsap-scrolltrigger, public named hall rendered 4★. GitHub main public-projection API file confirms named and Origin of Scroll Animation. Rank is not validation of this diagnostic.
- Package gsap@3.15.1 tarball from npm registry; npm reported SHA512 integrity: sha512-63yjWRFWj3QRP1UOuD8kcidCcy3nxb1mMRpwHr/xJRvPfm9GtWOXFAYUiL0ro1fgPq2nY53LR+98pAgy9BumBg==. Downloaded sha512 hex eb7ca35911568f74113f550eb83f24722742732de7c5bd66311a701ebff1251bcf7e6f46b5639714061488bd2ba357e03eada7639dcb47ef7ca40832f41ba606. Extracted only gsap.min.js and ScrollTrigger.min.js.
- Runtime Node 24.24.0, Chromium 158.0.8127.0 via @sparticuz/chromium, local Playwright. Browser contexts routed to local server only; no user or external data, no credentials. This does not prove formal research isolation.

## Reproduction
Download exact package without script execution: `npm pack gsap@3.15.1 --ignore-scripts`; verify tarball digest above. `mkdir -p vendor; tar -xzf gsap-3.15.1.tgz -C vendor --strip-components=2 package/dist/gsap.min.js package/dist/ScrollTrigger.min.js`. Use Playwright and a compatible trusted Chromium runtime. run.mjs uses local Playwright and packaged Chromium import locations; adapt only those two paths to equivalent installed dependencies. Run `node run.mjs` from this folder. Local HTTP fixture allows only the three intended paths, outside requests aborted; actual testing uses no host networking beyond loopback. draw.py reproduces SVG from receipt. render-figure.mjs renders local SVG without external network.

Measurements: 960×720 viewport; 600px initial section top, inserted content heights 120/240/360; 400px scroll range, horizontal translation 240; seven offsets (-100,0,100,200,300,400,500) per arm, two repetitions each with a fresh context (84 samples). Within one context stale arm first and refresh arm second. Setup and sampled numeric rows repeat identically; no page errors. Expected CSS translation = 240*clamp((scrollY - actualTop)/400,0,1). Max sampled errors 72/144/216px stale, 0 all after refresh. Screenshot pair captured at offset 0 for height 240, repeat 1, actual screen (not locator auto-scroll). Selected stale progress 0.6/translation 144px, refreshed zero. Scope limited to this fixture; not randomized/order-controlled or skill effectiveness, no UX/performance inference, no formal benchmark admission.

## Deliverables
- fixture.html, run.mjs, raw receipt.json.
- no-refresh.png and refresh.png actual viewport screenshots.
- draw.py, figure.svg and figure.png measured chart. 
- post.md working research-backed copy; SHORT-BRIEF.md private A/B hook concepts, not rendered cut or evaluation.
No third-party JS bundles are included in archive. No new voice/image costs. Source ledger above; no official video embedded because no video was selected/verified. 
