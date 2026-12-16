---
name: dbvalet website
version: alpha
colors:
  light-paper: "#eceae3"
  light-paper-raised: "#f7f5ef"
  light-ink: "#16181a"
  light-ink-2: "#3a3c37"
  light-muted: "#5a5b54"
  light-rule: "#16181a"
  light-brass: "#7a5a12"
  light-brass-wash: "#c9a24a"
  light-steel-wash: "#9ea3a6"
  light-stamp-red: "#ab2a20"
  light-ok: "#2c6636"
  light-warn: "#845400"
  dark-paper: "#141517"
  dark-paper-raised: "#1d1f21"
  dark-ink: "#ece8dd"
  dark-ink-2: "#c9c4b7"
  dark-muted: "#a19c90"
  dark-rule: "#cfc9bb"
  dark-brass: "#d4ae5c"
  dark-brass-wash: "#b8923a"
  dark-steel-wash: "#6d7276"
  dark-stamp-red: "#f0675c"
  dark-ok: "#84c98f"
  dark-warn: "#e2ad55"
  term-bg: "#0f1113"
  term-text: "#e8e6df"
  term-dim: "#9e9b92"
  tag-paper: "#f7f5ef"
  tag-ink: "#16181a"
typography:
  display:
    fontFamily: "Big Shoulders"
  body:
    fontFamily: "Public Sans"
  code:
    fontFamily: "Geist Mono"
---
## Overview

**Creative North Star: "The Key Counter"**

dbvalet is a key-cutting counter. The master key stays clamped in the keychain, the agent gets a cut brass copy with a claim tag, and the copy is voided on exit. The page is set like a key-blank catalogue: numbered plates under ink rules, engraved line drawings with hatching, condensed stamped capitals, rubber-stamp verdicts and a counter ticket for the install command. The working terminal is the evidence and stays dark in both themes.

`src/styles/global.css` owns every value. The front matter above is generated from it: run `node scripts/design.mjs --write` after a token change and `node scripts/design.mjs` to check drift. Each color name pairs a theme with its CSS variable (`light-brass` is `--brass` in the light theme). Use the variable in code, never the hex.

The world refuses the category default for developer tools: dark glow, gradient headlines, bento cards, grain and shimmer.

**Key Characteristics:**
- Two themes, catalogue paper (light) and ink ground (dark), following the system setting with a saved toggle.
- Two fixed materials that ignore the theme: the dark terminal and the paper claim tag.
- Square corners, ink rules and hatching instead of shadows and fills.
- One truth per plate, in a fixed reading order.
- Every verdict is a stamp that carries words, never color alone.

## Colors

Ink on paper, with brass for the cut copy, steel for the master and one stamp red. Every themed token is a `light-dark()` pair on `:root`.

### Primary
- **Ink** (`--ink`): headings, body text on paper, the primary button fill and the focus ring.
- **Rule** (`--rule`): every structural line: plate rules, figure grids, the ticket, the terminal frame. `--rule-soft` is the hairline between list rows and the resting underline of links.

### Secondary
- **Brass** (`--brass`): the one accent word in a heading ("PostgreSQL", "copy.") and the hover fill of the ink button and the ticket stub.
- **Brass Wash** (`--brass-wash`): the cut copy's fill in drawings, the trust-line rule under the install ticket and text selection. Never a text color.
- **Steel Wash** (`--steel-wash`): the master key and clamp fill in drawings only.

### Tertiary
- **Stamp Red** (`--stamp-red`): refusals and the numbers in the Limits list.
- **OK** (`--ok`) and **Warn** (`--warn`): green and amber stamp verdicts and the copied state of the ticket.

### Neutral
- **Paper** (`--paper`) and **Paper Raised** (`--paper-raised`): the ground and the raised surfaces (the ticket, the skip link).
- **Ink 2** (`--ink-2`) for reading text and **Muted** (`--muted`) for captions, plate numbers and secondary lines.
- **Terminal** (`--term-*`): fixed dark material in both themes, with its own status colors (`--term-ok`, `--term-err`, `--term-warn`, `--term-brass`).
- **Claim tag** (`--tag-*`): fixed paper material in both themes, with `--tag-ok` and `--tag-red` for its doors.

### Named Rules
**The Two Materials Rule.** The terminal is always dark and the claim tag is always paper, whichever theme is on. Style them only with `--term-*` and `--tag-*`, never with the themed tokens.

**The One Brass Word Rule.** A heading carries at most one brass word, and brass marks the copy, never decoration.

**The Record Sleeve Rule.** A whole region may switch material with `.inverse`, which swaps the themed tokens to the other theme (the closing plate in `Footer.astro`). Swap whole regions, never single cards.

## Typography

**Display Font:** Big Shoulders (fallback "Arial Narrow"), condensed and stamped, always uppercase.
**Body Font:** Public Sans (fallback system-ui), plain reading text.
**Code Font:** Geist Mono (fallback ui-monospace), with ligatures off, for every command and token.

All three are self-hosted Latin subsets under OFL-1.1. Hierarchy comes from scale and weight, not color.

### Hierarchy
- **Hero** (`.display .h-hero`; 800, clamp(2.25rem, 4.6vw, 4.25rem), and clamp(2.25rem, 3.9vw, 3.75rem) from 1280px so it sets in 3–4 lines and the ticket stays on a laptop's first screen, line-height 1.08, tracking 0.01em, balanced): the H1 only. The taller line-height leaves room for the comma after "PostgreSQL".
- **Plate heading** (`.display .h-plate`; 800, clamp(2.25rem, 4.6vw, 3.75rem), line-height 1.04, max 18ch): every H2, through `PlateHead`.
- **Figure title** (`.display .h-fig`; 800, 1.75rem, line-height 1): H3 inside figures.
- **Code caps** (`.code-caps`; 700, 0.8125rem, tracking 0.16em, uppercase): plate numbers, figure index prefixes, step codes and footer marks. `.tag-key` is its smaller tag version (0.75rem, tracking 0.2em).
- **Lede** (`.lede`; 1.125rem, line-height 1.55, `--ink-2`, max 62ch): one paragraph under each plate heading.
- **Body** (0.9375rem, relaxed line-height, `--ink-2`, max 58ch): notes, limits and FAQ answers.
- **Mono** (`.mono`): inline commands at 0.9em of the sans, the ticket command at 0.875rem, terminal text at 0.78rem with line-height 1.65.

## Layout

- A centered 90rem page with 16px, 24px and 48px side gutters (`px-4 sm:px-6 lg:px-12`). Breakpoints are 640px, 1024px and 1280px.
- Each section is a **plate**: a 1.5px ink rule across the top, 4.5rem above the content and 5rem below.
- The hero is one grid. From 1024px it has two columns (the plate, then the bench with the claim tag under the terminal); from 1280px it has three (40%, the bench, 20.5rem for the claim tag), and the tag spans both rows. The left plate is ruled off on its right. On a phone the order is plate number, H1, lede, ticket, master drawing (Fig. 1a), claim tag (Fig. 1b), terminal, so the ticket sits on the first screen, the figures read in number order and the claim tag stays directly above its terminal.
- Figure sets sit in one ruled box split by 1.5px dividers, three across from 1024px.
- The page must fit at 320px without horizontal scroll. The Brew command never wraps; the Cargo command breaks only after slashes in its URL.

## Elevation & Depth

Flat. Depth comes from ink rules, hatching and switching materials, not from shadows.

**Shadow Vocabulary**
- **Hanging tag** (`box-shadow: 0 18px 32px -18px color-mix(in srgb, var(--tag-ink) 45%, transparent)`): the claim tag only, which hangs off the cut copy on its string.

Physical objects tilt instead of lifting: the claim tag sits at 2.5deg (1.25deg on narrow phones), a verdict stamp at -2deg and the void stamp at -8deg.

## Shapes

- Square corners everywhere. The only round shape is the claim tag's eyelet.
- Rule weights carry meaning: 1.5px for structure (plates, figure grids, buttons), 2px for the ticket and the terminal frame, 2.5px for the claim tag, 3px for a stamp and 4px for the void stamp.
- A dashed rule is a perforation: the ticket stub and the rows of the claim tag.
- Drawings are engraved SVG line work with a 2px `--ink` stroke, filled with the shared patterns in `Layout.astro` (`#hatch`, `#hatch-fine`, `#cross`) over a faint brass or steel wash. Every drawing is `aria-hidden` and its meaning is in the figcaption.

## Components

Reuse what exists: `PlateHead`, `InstallPill`, `HeroTerminalDemo`, `BoundaryPlayground`, `QuickstartSection`, `ThemeToggle` and the classes in `global.css`.

- **Plate and index tab** (`.plate`, `.plate-no`, `PlateHead`): the plate number hangs from the section rule as a tab ruled on three sides, set in code caps and hidden from screen readers. It carries only "Plate NN", never a phrase.
- **Buttons** (`.btn`): a 1.5px ruled rectangle in display caps, at least 2.25rem tall. Hover fills with ink and press moves down 1px. `.btn-ink` is the solid version for the header Install link and hovers to brass. `.btn-term` is the version inside the terminal.
- **Install ticket** (`InstallPill`, `.ticket`): the primary action, with a stamped `Brew | Cargo` selector on top and a visible `macOS & Linux` note. The command sits on a raised paper ticket (`overflow-x: auto`) with a flat right-edge `→` scroll cue when it overflows, separated by a dashed perforation from an ink Copy stub. The stub narrows below 26rem and drops under the command below 23.5rem. Copy states are "Copy", "Copied" (green stub) and "Press ⌘C" / "Press Ctrl+C" (or "Long-press the command" on touch pointers, with `--warn` stub styling; one long-press selects the whole command) when the clipboard is blocked, each announced through a status region.
- **Terminal** (`.term`, `.term-bar`, `.term-body`, `.term-tab`): dark in both themes. Step tabs are stamped codes, and the selected tab inverts. Line colors are `.t-dim`, `.t-ok`, `.t-err`, `.t-warn`, `.t-brass` and `.t-cmd`. Terminal Copy buttons carry `data-state` styling (`--term-ok` when copied, `--term-warn` on manual fallback). Every scripted run is labelled "Simulated run" or "Simulated output", and Replay announces "Replaying simulation" through a status region.
- **Claim tag** (`.tag`, `.tag-row`, `.tag-key`, `.door`): the badge as a key tag, with a brass-ringed eyelet, role, holder, max run (8h, then "Dropped after 9m 41s" at exit; it never counts down), doors (SELECT ✓, WRITE ✕, ADMIN ✕, with screen-reader "no"), token and a dedicated bottom stamp slot so `Void on exit` never overlaps the token.
- **Stamp verdicts** (`.stamp-ok`, `.stamp-warn`, `.stamp-red`, `.stamp-void`): bordered display caps that always say the verdict in words ("Refused by PostgreSQL", "Contained at exit", "Expired & swept", "Void on exit").
- **Figures**: every drawing or demo is a `figure` with a code-caps index prefix ("Fig. 2a ·") followed by a sentence-case caption, numbered by plate.
- **Links** (`.link`): underline in `--rule-soft`, turning to the text color on hover.
- **Trust line**: a paragraph between two 2px brass-wash rules, used once for the admin-login fact under the ticket.
- **FAQ** (`.faq`): `details` with a plus mark that turns 45deg when open.
- **Header**: a 56px sticky bar under a 1.5px rule with the wordmark, the version pill (`v0.2.0` from `src/lib/release.ts`, from 420px so it never collides with Install, with `↗` external mark), nav from 1024px with plain labels (Proof, Quickstart, How it works, Works with, Limits, FAQ; active section gets ink text and brass underline, hover gets ink underline) (native `<details>` jump menu below 1024px including `#install`, inverted open state, Escape and outside-click dismiss), the Install button, GitHub and the theme toggle (which rotates 180deg in dark mode, tracks live OS `prefers-color-scheme` changes when unsaved, and uses static `aria-label="Dark theme"` and `aria-pressed`).

### Motion

One easing, `--ease-out` (cubic-bezier(0.23, 1, 0.32, 1)).
- **Notch reveal**: the copy's notches are cut with `clip-path` over 260ms, 110ms apart.
- **Ink-in**: tag fields and terminal lines fade up 3px over 320ms, staggered 50ms (replayed figure lines: 300ms, 140ms apart).
- **Stamp-down**: the void stamp lands over 420ms (figure verdicts 380ms), overshooting to 0.96 scale and settling.
- **Controls**: color changes take 140ms and a press takes 120ms.
- Pause freezes every running animation, the stamp included.

**The Settled State Rule.** No-JS and reduced motion show a finished run; the server renders it. With motion and JS, CSS keyed on `html.js` and the `data-s` step markers shows step 1 until the island mounts, so the run starts from what was painted and never visibly resets. The first automatic start (`data-quiet`) leaves step 1 and the key notches as painted; only steps 2–4 and the stamp ink in, and "Run again" replays everything. If the island never mounts, the finished run returns after 6s, and it stays if the island mounts later. Under reduced motion every animation becomes a 200ms opacity fade with zero stagger delay, and the hero never auto-advances (its transport steps manually with "Next step" / "Start over").

## Do's and Don'ts

### Do:
- **Do** take every color from a `global.css` variable and rerun `node scripts/design.mjs` after changing one.
- **Do** keep text contrast at 4.5:1 or higher in both themes and inside the terminal and the claim tag.
- **Do** give every control a target of at least 24px. Buttons are 2.25rem tall and list links 44px (`min-h-11`).
- **Do** keep the focus ring: a 2px `--ink` outline offset 3px, switching to `--term-text` inside the terminal.
- **Do** gate hover effects to `(hover: hover) and (pointer: fine)`.
- **Do** put the meaning of every drawing in its caption and every verdict in stamp text.
- **Do** keep the install ticket as the one primary action on the page.

### Don't:
- **Don't** use glow, grain, shimmer, gradients, blur or glass.
- **Don't** round corners, apart from the claim tag's eyelet.
- **Don't** add shadows beyond the hanging claim tag.
- **Don't** theme the terminal or the claim tag.
- **Don't** signal state with color alone.
- **Don't** add raster imagery or WebGL. Drawings are SVG line work with hatching.
- **Don't** put a phrase in a plate tab or add labels above headings.
