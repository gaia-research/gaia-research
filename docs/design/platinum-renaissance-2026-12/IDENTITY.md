# Identity: Milim, Mini Milim and Nova

All three characters keep their identities and roles in the redesign. Milim and her companion are the production components, and their source files are not edited. Nova keeps the same role, and Nova's status as an AI agent is now stated on every post that credits Nova.

Three points need your eye:

1. **On phones the companion starts docked on every page except home.** This was added to the prototype while this document was being written. The docked portrait still covers part of the text.
2. **The founder's review line now appears on all 20 posts that credit Nova.** The live site prints it on 8. Please confirm it is true of the other 12.
3. **Milim's hero art shows a dark fringe on the light page.** It is in the source artwork, and the dark site hid it.

Paths beginning `prototype/` and `working/` are in this directory. Other paths start at the repository root. The prototype was checked on 2026-12-25 between 17:25 and 17:40 UTC and was still being edited.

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

![The home hero with the working layer on](screens/identity/milim-hero.png)

With "Show the work" off, the same character stands in front of the live site's laboratory plate.

![The home hero with the working layer off](screens/identity/milim-hero-finished-cut.png)

About introduces her by name, title and the word "Mascot". It states that she belongs to Gaia Research and that Skill Heaven has its own guide, Lucy (`prototype/views/about.html`).

![Milim in the "Who is in the lab" section](screens/identity/milim-about.png)

The home page's house rules are still credited to her.

### What changed, and what did not

| Changed | Not changed |
|---|---|
| The page behind her is light when the working layer is on. | Her artwork, animation file and expressions |
| The orbit rings, sparks and blue reflection around her are hidden (`prototype/css/chrome.css`). | Gaze, poke reactions and gestures |
| Her speech bubble is light with a dark outline. | Every line she speaks |
| Her caption is in sentence case. | Her title and role |

### Known problems in her artwork

These come from existing files, not from the redesign.

- The hero character has a dark, ragged fringe around her hair. It is visible in the first image above.
- The small hoodie text does not read "DRAGONOID No. 1", as `MILIM.md` requires.
- The three-names poster on About shows her with magenta eyes and a bow-like clip instead of two stars. It also contains misspelled lettering (`working/inventory-assets.md`, sections 0.2 and 5.4).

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
| Drag, resize, minimise, restore | All worked |
| Bubbles by route | Different lines appeared on the blog, About, MCP, research and labs pages |
| Reaction to Context Diet and to a craft fusion | Both appeared |
| Hero hand-off | The hero flew to the corner and became the companion |

![The hand-off in flight](screens/identity/milim-handoff.png)

![The companion settled, with a bubble](screens/identity/milim-companion.png)

### What the redesign adds

These behaviours are in the prototype's shell, not in her component.

**She starts docked on tool and game pages.** On Context Diet, Infinite Skill Craft and Supabase Hub she begins as a round portrait. The shell presses her own minimise button, and restores her when the visitor leaves (`dockCompanion` in `prototype/js/app.js`). If the visitor had already minimised her, she stays minimised.

![Docked on Context Diet](screens/identity/milim-companion-docked.png)

**On phones she starts docked on every page except home.** The same function does this at widths up to 700 pixels.

![Docked on the blog at phone width](screens/identity/milim-companion-phone.png)

**On phones her bubble waits for a scroll.** It stays hidden until the page has moved 160 pixels (`markTop` in `prototype/js/app.js`, and the last rule in `prototype/css/chrome.css`). Since she now starts docked, this matters mainly once she has been called out.

![Called out on the blog at phone width](screens/identity/milim-companion-phone-called-out.png)

### Problems to fix

- **Docking can outlast the page.** Her minimised state is saved in the browser. Loading another page afresh after a tool page leaves her docked there too. Moving between pages without a reload restores her correctly.
- **The docked portrait is not at the edge.** It sits where her full figure would start, so on a phone it covers part of a post title.
- **Some of her lines are out of date.** On `/mcp` she still promotes the retired server. This is the live site's text, left unedited.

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

Of the 11 without a disclosure, 10 call Nova "Head Researcher" and one names Nova as co-author with no role. These counts were checked against the page files. `working/STATUS.md` says ten because it leaves out the co-authored post.

### What the prototype does

One byline component prints on every post, fed by the author records (`bylineRows` in `prototype/js/views/read.js`). For a Nova post it prints:

| Row | Text |
|---|---|
| Written by | Nova, linked to GitHub; "Head Researcher, Gaia Research"; an "AI research agent" chip |
| Editorial review | Marcus Tiongson, Founder |

All 20 posts that credit Nova printed both rows. The five posts credited to the founder alone printed the founder's name and role, with no review row.

![The title block of a Nova post](screens/identity/nova-byline-post.png)

A signature at the foot of each Nova post prints the disclosure sentence from `nova.json`, which the live site never shows. It also lists what the founder reviews.

![The signature on the same post](screens/identity/nova-signature.png)

| Other surface | What it shows | Source |
|---|---|---|
| About | Nova's avatar, role, AI chip, disclosure and the review rule | `prototype/views/about.html`, `prototype/js/views/about.js` |
| Blog archive | The compact byline on cards. The introduction says Nova is an AI research agent and that the founder reviews every Nova post | `prototype/js/views/blog.js`, `prototype/views/blog.html` |
| Nova's Skill Evaluations | A masthead with avatar, AI chip, disclosure and review note, then a dated log | `prototype/js/views/hooks/nova.js` |
| Research reports | The report's own author line at the top, and the signature with the disclosure at the foot | `prototype/js/views/read.js` |

![Nova in the "Who is in the lab" section](screens/identity/nova-about.png)

![Nova's bench log](screens/identity/nova-bench-log.png)

### What changed, and what did not

| Changed | Not changed |
|---|---|
| One byline format replaces nine. | Nova's name, role and GitHub link |
| The AI disclosure is on every post that credits Nova. | The founder's editorial authority |
| The review line is on every post that credits Nova. | Who each post credits |
| Nova's avatar appears on the site for the first time. | The text of Nova's published work |

### Points to check

- **Order of credit.** `parallel-cheap-scouting-frontier` names the founder first on the live site. The new byline always puts Nova first, with the founder under "With".
- **Archive credits.** The archive credits `rumination-index` to Nova, while the post credits the founder. It also omits the founder from three co-authored posts. The live data has the same conflicts.
- **Two reports lack a disclosure at the top.** The compaction and parallel-scouting reports name Nova in the header without saying Nova is an AI. The signature at the foot does say it.
- **The reviewer's link.** Seven live posts link the founder's name to LinkedIn. The new review line has no link.

## Identity decisions for the founder

These come from `working/STATUS.md`, "Decisions to put to the founder".

1. **Nova's byline.** Approve one canonical byline for every Nova post.
2. **Nova's avatar.** Approve its use on author surfaces. The asset ledger still marks it "candidate".
3. **"Who is in the lab".** Approve the section on About, including the line that names Lucy as Skill Heaven's guide.
4. **Artwork repairs.** Commission a clean edge for Milim's hero character and corrected lettering on the three-names poster.

One decision is newer than that list:

5. **The companion on phones.** Decide whether she should start docked everywhere except home.
