# Identity: Milim, Mini Milim and Nova

All three characters keep their identities and roles in the redesign. Milim and her companion are the production components, and the prototype does not edit their source files. Nova keeps the same role, and Nova's status as an AI agent is now stated on every post that credits Nova.

Three points need your eye:

1. **Your review line now appears on 19 posts.** The live site prints it on 8, so on 11 posts it is a new public statement that you reviewed them. Please confirm it is true.
2. **The companion starts docked on more pages.** She begins as a small round portrait on the tools and the game, on four full-width reading pages, and on phones everywhere except home. A click, a tap or the keyboard brings her out, and she then stays out until the visitor tucks her away.
3. **Milim's hero art shows a dark fringe on the light page.** It is in the source artwork, and the dark site hid it.

Paths beginning `prototype/` and `working/` are in this directory. Other paths start at the repository root. The prototype was checked on 2026-12-25 and is frozen.

## Milim

### What is canonical

| Fact | Source |
|---|---|
| Milim is Gaia Research's lab mascot, not the Skill Heaven or Skill Hell persona. This is an invariant. | `founder/RATIFICATION.md`, entry N7; `founder/LEXICON.md` |
| Her title is Chief Capability Scout. | `PRODUCT.md`; the hero caption in `app/page.tsx` |
| The Skill Heaven persona is Lucia, known as Lucy. | `founder/RATIFICATION.md`, entry N7; `founder/LEXICON.md` |
| Her look: very long, loose, bright pink hair with no twintails; two yellow star pins; bright blue eyes; a small fang; an oversized black hoodie with a white baby dragon; black thigh-high socks with two pink stripes; chunky black, white and pink sneakers. | `MILIM.md` in the `marketing-tasks` repository, quoted in `working/inventory-assets.md`, section 2.2 |

### What the prototype does

The home hero mounts the production `MilimLive` component with its live character, poster image, speech bubble and poke button (`prototype/tools/islands-entry.tsx`, `prototype/js/views/home.js`). Her caption reads "Milim · Chief Capability Scout".

![The home hero with the working layer on: Milim between the headline and three yellow receipts, with a speech bubble above her](screens/identity/milim-hero.webp)

With "Show the work" off, the same character stands on the same bright sheet. Only the working layer goes: the blue lines, the receipts, the title block and the frame corners.

![The home hero with the working layer off: the same sheet with the headline, the buttons and Milim](screens/identity/milim-hero-work-off.webp)

On a short window, such as a laptop's, her speech bubble stands beside her head instead of above it.

About introduces her by name, title and the word "Mascot". It states that she belongs to Gaia Research and that Skill Heaven has its own guide, Lucy (`prototype/views/about.html`).

![Milim in the "Who is in the lab" section, on a pale pink sheet, labelled Mascot](screens/identity/milim-about.webp)

The home page's house rules are still credited to her.

The Skill Tree scene near the foot of the home page keeps its production artwork, in which a very small Milim sits at the roots. The picture now comes to rest where she can be seen. While the scene is on screen the companion stays silent.

![The roots of the Skill Tree: the small painted Milim sits on the rock at left, and the companion stands beside her without a bubble](screens/identity/milim-tree.webp)

### What changed, and what did not

| Changed | Not changed |
|---|---|
| The page behind her is light. | Her artwork, animation file and expressions |
| The orbit rings, sparks and blue reflection around her are hidden (`prototype/css/chrome.css`). | Gaze, poke reactions and gestures |
| Her speech bubble is light with a dark outline. | Every line she speaks |
| Her caption is in sentence case. | Her title and role |

### Known problems in her artwork

These come from existing files, not from the redesign.

- The hero character has a dark, ragged fringe around her hair. It is visible in the first image above.
- The small hoodie text does not read "DRAGONOID No. 1", as `MILIM.md` requires.
- The three-names poster shows her with magenta eyes and a bow-like clip instead of two stars. It also contains misspelled lettering (`working/inventory-assets.md`, sections 0.2 and 5.4). The poster no longer opens About; it is a smaller plate in the page's change log.

## Mini Milim, the page companion

### What is canonical

In code she is `MilimPet`, and her accessible name is "Milim and Gaia page companion". Gaia is the small white dragon she carries. "Mini Milim" is not a term used in the code.

| Behaviour | Source |
|---|---|
| Appears on every page | `app/layout.tsx` |
| Drag; arrow keys, with Shift for larger steps; minimise and restore; resize; position remembered | `lib/pet-sprite.js` |
| Speech bubbles chosen by route | `components/MilimPet/MilimPet.tsx`, `components/MilimPet/tooltips.ts` |
| Reacts to a fusion in the craft lab and to an analysis in Context Diet | `components/MilimPet/MilimPet.tsx` |
| Only one Milim is active at a time on the home page: the hero hands over to the companion on scroll | `components/HeroMilimBridge.tsx`, `lib/milim-bridge.ts`, `lib/milim-transition.ts` |

### Proof that the production components are used

`prototype/tools/islands-entry.tsx` imports them from the production folders and mounts them:

```tsx
import MilimLive, { type MilimLiveProps } from "@/components/MilimLive";
import { MilimPet } from "@/components/MilimPet";
import { HeroMilimBridge } from "@/components/HeroMilimBridge";
```

`prototype/tools/build.mjs` excludes them from the colour and styling changes applied to other production pages:

```js
const UNTOUCHED = /(components\/(MilimLive|HeroMilimBridge|MilimDragon)\.tsx|components\/MilimPet\/|lib\/(milim|pet)[^/]*)/;
```

One transform is applied to their code, in the bundle only. It makes public file addresses relative, because the prototype has no site root:

```js
b.onLoad({ filter: /(milim-rive\/asset\.ts|MilimPet\.tsx|HeroMilimBridge\.tsx)$/ }, (args) => {
  const src = readFileSync(args.path, "utf8")
    .replace(/"\/(assets\/pets\/[^"]+)"/g, 'new URL("$1", document.baseURI).href')
    .replace(/"\/(assets|milim|rive)\//g, '"$1/');
```

The excerpt omits the source comment. The prototype also supplies small stand-ins for the Next.js image and navigation modules and for the animation runtime's exports (`prototype/tools/shims/`). The companion's production stylesheet is not loaded; `prototype/css/chrome.css` restyles the same class names.

### What was tested

| Behaviour | Result in the prototype |
|---|---|
| Arrow keys | Moved 8 pixels, and 24 with Shift |
| Drag, resize, minimise | All worked |
| Restore from the docked portrait | Worked by mouse, touch and keyboard. A longer press with the mouse still drags her |
| Bubbles by route | Different lines appeared on the blog, About, MCP, research and labs pages |
| Reaction to Context Diet and to a craft fusion | Both appeared |
| Hero hand-off | The hero flew to the corner and became the companion |
| A reload on another page after a docked page | She came back out where she should be out |
| Called out by hand on a docked page | She stayed out on later pages and after a reload |
| Tucked away by hand | She stayed tucked away on later pages |

![The hand-off in flight: Milim crosses from the latest posts to the ledger](screens/identity/milim-handoff.webp)

![The companion settled beside the ledger with Gaia in her arms, speaking](screens/identity/milim-companion.webp)

### What the redesign adds

These behaviours are in the prototype's shell, not in her component.

**She starts docked on seven pages.** These are the three tool and game pages (Context Diet, Infinite Skill Craft and Supabase Hub) and the four full-width reading pages (the claim index, the Orchestration Guide, the Agent Playbook and the compaction report). There she begins as a round portrait. The shell presses her own minimise button and remembers that it did, so she comes back out on the next page, even after a reload (`dockCompanion` in `prototype/js/app.js`). The visitor's own choice comes first. Called out on one of these pages, she stays out on later pages until she is tucked away. Tucked away by hand, she stays tucked away until she is called out.

![Docked on Context Diet: a round portrait of Milim and Gaia at the right edge](screens/identity/milim-companion-docked.webp)

**On phones she starts docked on every page except home.** The same function does this at widths up to 700 pixels. The portrait is smaller there and pinned to the bottom right corner.

![Docked on the blog at phone width, in the bottom right corner](screens/identity/milim-companion-phone.webp)

**Her first bubble waits for a scroll, at every screen size.** It stays hidden until the page has moved 160 pixels.

![Called out on the blog at phone width, with a bubble](screens/identity/milim-companion-phone-out.webp)

**She says nothing at the Skill Tree.** Her bubble stays hidden while that scene is on the home page's screen.

On every other page she stands where she always has, and overlaps the right edge of wide pages. You have said this is fine.

### Problems to fix

- **On the live site, a mouse click does not bring her out.** Her drag handler takes the click before the button can. The prototype corrects this from outside her code. Production should put the same rule in her own code, which is the one edit this design needs (`HANDOFF.md`, section 10.1).
- **Some of her lines are out of date.** On `/mcp` she still promotes the retired server. This is the live site's text, left unedited and deferred with the other data corrections.

### What did not change

Her sprite sheet, animations, lines, controls, keyboard support, accessible name and saved position are unchanged. Her bubble, buttons and docked portrait are restyled for the light page. The pink glow when she lands is gone; the small bounce remains.

## Nova

### What is canonical

| Fact | Source |
|---|---|
| Nova is Gaia Research's AI Head Researcher and an official writer. | `docs/authorship/nova-editorial-authority.md` |
| Nova is an AI research agent and is never presented as a human author. A byline, author card or profile must say so. | Same document; `identity.kind` in `content/authors/nova.json` |
| The founder reviews every Nova piece before publication. Nova cannot publish alone. | Same document; `editorial` in `content/authors/nova.json` |
| Compact cards may print "Nova · Head Researcher, Gaia Research" if the page they lead to carries the AI disclosure and review line. | Same document |

### The problem on the live site

The live site has no byline component. Each post writes its own, in nine different formats.

| Measure, across the 25 live posts | Count |
|---|---|
| Posts whose byline credits Nova | 20 |
| Of those, bylines that say "AI research agent" | 9 |
| Of those, bylines with no AI disclosure | 11 |
| Of those, bylines that name the editorial reviewer | 8 |

Of the 11 without a disclosure, 10 call Nova "Head Researcher" and one names Nova as co-author with no role. These counts were checked against the page files. The 11 are:

- `agent-plugins-skill-landscape`
- `capability-amplification`
- `cheapest-agent-not-cheapest-outcome`
- `context-compaction-curve`
- `context-compaction-phase-2`
- `dont-make-the-model-think-harder`
- `orchestrator-tax-cold-cache`
- `parallel-cheap-scouting-frontier`
- `reflex-agents-and-classifiers`
- `skill-evaluator-vs-skillopt`
- `the-right-to-ship`

### What the prototype does

One byline component prints on every post, fed by the author records (`bylineRows` in `prototype/js/views/read.js`). It keeps the order of names the live page gives. For a post that Nova wrote alone or led, it prints:

| Row | Text |
|---|---|
| Written by | Nova, linked to GitHub; "Head Researcher, Gaia Research"; an "AI research agent" chip |
| With | The founder, on co-written posts |
| Editorial review | Marcus Tiongson, Founder |

All 20 posts that credit Nova print the "AI research agent" chip. Nineteen of them print the review row. The exception is `parallel-cheap-scouting-frontier`, which the founder led: it prints the founder under "Written by" and Nova, with the chip, under "With". The five posts credited to the founder alone print the founder's name and role.

![The head of "The Right to Ship": Nova's name, role and AI chip, then the editorial review, in the title block](screens/identity/nova-byline-post.webp)

A signature at the foot of each post that credits Nova prints the disclosure sentence from `nova.json`, which the live site never shows. On the 19 posts Nova wrote or led, a yellow slip beside it lists what the founder reviews.

![The signature at the foot of a post: Nova's card, and the yellow editorial review slip](screens/identity/nova-signature.webp)

| Other surface | What it shows | Source |
|---|---|---|
| About | Nova's avatar, role, AI chip, disclosure and the review rule | `prototype/views/about.html`, `prototype/js/views/about.js` |
| Home page post cards | The compact byline, "Nova · Head Researcher, Gaia Research" | `compactByline` in `prototype/js/lib.js` |
| Blog archive | The same compact byline on cards. The introduction says Nova is an AI research agent and that the founder reviews every Nova post | `prototype/js/views/blog.js`, `prototype/views/blog.html` |
| Research ledger | A yellow note for the pinned evaluations, with avatar, compact byline and stamp | `prototype/js/views/research.js` |
| Nova's Skill Evaluations | A masthead with avatar, AI chip, disclosure and review note, then a dated log | `prototype/js/views/hooks/nova.js` |
| Research reports | The report's own author line at the top, with the AI disclosure beside Nova's name, and the signature with the disclosure at the foot | `prototype/js/views/read.js` |

![Nova in the "Who is in the lab" section, with the AI chip under the role](screens/identity/nova-about.webp)

![Nova's pinned note on the research ledger: avatar, compact byline and the WIP stamp](screens/identity/nova-ledger-note.webp)

![The masthead of Nova's bench log, with the editorial review slip](screens/identity/nova-bench-log.webp)

### What changed, and what did not

| Changed | Not changed |
|---|---|
| One byline format replaces nine. | Nova's name, role and GitHub link |
| The AI disclosure is on every post that credits Nova. | The founder's editorial authority |
| The review line is on every post that Nova wrote or led. | Who each post credits, and in what order |
| Nova's avatar appears on the site for the first time. | The text of Nova's published work |

### Points to check

- **Archive credits.** The archive credits `rumination-index` to Nova, while the post credits the founder. It also omits the founder from three co-authored posts. The live data has the same conflicts, and correcting them is deferred.
- **The reviewer's link.** Seven live posts link the founder's name to LinkedIn. The new review line has no link.

## Identity decisions for the founder

These four are also in `HANDOFF.md`, section 12, under the numbers given.

1. **Nova's byline and your review line** (1). Approve one byline for every Nova post, and confirm that you reviewed the 19 posts that will say so.
2. **Artwork repairs** (6). Decide whether a clean edge for Milim's hero character and corrected lettering on the three-names poster must come before launch.
3. **Nova's avatar** (7). Approve its use on author surfaces. The asset ledger still marks it `candidate`.
4. **"Who is in the lab"** (8). Approve the section on About, including the line that names Lucy as Skill Heaven's guide.
