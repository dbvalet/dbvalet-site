---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: []
---

# dbvalet landing page: Key counter redesign

- **Scope:** replace the visual world of the single landing page (`src/pages/index.astro`, its components, `src/styles/global.css`, `src/layouts/Layout.astro`). Product truth comes from PRODUCT.md and the dbvalet README. DESIGN.md is replaced at finish.
- **Mode:** Persuade.
- **Audience:** solo developers running Claude Code, Codex or Grok Build against their own PostgreSQL.
- **Job:** decide within a minute, then copy the install command.
- **Proof:**
  - the working hero terminal
  - real SQLSTATE refusals (25006, 42501)
  - the honest limits (the ALTER ROLE direct-connection window, the Supabase shared pooler, same-OS-user processes)
- **Constraints:**
  - No WebGL or heavy raster imagery: drawings are SVG line work with hatching.
  - JavaScript weight no higher than today.
  - Keep every fix from PRs #1 and #2: honest copy feedback, skip link, contrast of at least 4.5:1, system light/dark, 24px tap targets, a header that fits at 320px.
  - Reduced motion and no-JS render the settled state.
  - No new claims.
- **Owner decisions (2026-12-16):**
  - Key counter direction, with the badge idea folded in as the claim tag.
  - Keep a dark theme (ink ground) that follows the system setting, with a toggle.
  - Use "Grok Build", not Cursor (the owner says Cursor was acquired and renamed). Restore the original Grok Build mark from commit 73a0ca2.
- **Open:** none.

## Direction contract

**THESIS:** dbvalet is a key counter. Your master key stays clamped and the agent gets a cut copy with a claim tag that is voided on exit. The page refuses the category default: dark glow, gradient headline, bento cards.

**OWN-WORLD:**
- **Materials:** key-blank catalogue paper (light) or ink ground (dark), ink rules, brass for the cut copy and the single accent word, steel for the master, one stamp red. The working terminal stays dark in both themes.
- **Type:** condensed stamped capitals for headings, plate numbers and codes; a plain sans for reading text; monospace for commands.
- **Drawings:** engraved SVG line drawings with hatching.
- **Components:** sections are numbered plates with figure captions; results are rubber-stamp verdicts (green, amber or red, always with text); the install action is a counter ticket.
- **Never:** glow, grain, shimmer or gradients.

**STORY:** the visitor sees the master stay locked while a limited copy is cut. They try to break it in the playground (Postgres refuses, with one honest amber limit), learn three setup commands, see what a valet key cannot stop, and copy the install command.

**FIRST VIEWPORT:**
- **Header:** a thin ink rule with the wordmark and a catalogue number pill.
- **Left plate (about 42% wide):**
  - "Plate 01" caption.
  - Condensed uppercase H1 naming PostgreSQL and AI coding agents, with "PostgreSQL" in brass.
  - Lede.
  - The install ticket (`brew install dbvalet/tap/dbvalet` plus Copy) as the unmistakable primary action, with cargo and binaries in a muted line.
  - A brass-ruled trust line about the admin login, CREATEROLE and staging.
- **Right bench:**
  - The engraved master key in a clamp, labelled "Master · stays in keychain".
  - The brass cut copy, strung to a large claim tag: READER · holder claude · "stops working in" countdown · opens SELECT ✓ WRITE ✕ ADMIN ✕ · token.
  - The dark terminal driving it.
  - "VOID ON EXIT" stamps when the run completes.
- **Phone:** the claim tag is the hero object, under the H1 and above the ticket.

**FORM:**
- Grounded candidate 5 of 7 (key-cutting counter and key-blank catalogue).
- seed:a94c5bdb9cb9cd6a
- Raises:
  - **Night-instruments:** one truth per plate in a fixed reading order.
  - **Type specimen:** hierarchy by scale alone.
  - **Record sleeve:** material owns whole regions.
  - **Event horizon:** exit as one irreversible visible moment.
  - **Claim tag:** the badge's fields (holder, validity, doors, token), done in the key-tag form.

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Plate sequence

1. **Plate 01, the key:** the hero above.
2. **Plate 02, what this key opens:**
   - Fig 2a: UPDATE, refused by Postgres (25006).
   - Fig 2b: ALTER ROLE, an amber "contained at exit" with the honest direct-connection limit.
   - Fig 2c: kill -9, "copy filed down" (password expires within 15m, next run or `dbvalet gc` drops it).
   - This is the only crash demo on the page.
3. **Plate 03, quickstart:** `dbvalet setup app`, then commit `dbvalet.toml`, then `dbvalet run -- claude`. The script path appears in one line, and the Run button is labelled as a simulation.
4. **Plate 04, how the copy is cut:** keychain, then temporary role, then local proxy with a per-run token, in one diagram.
5. **Plate 05, works with:** agents and hosts, labelled "Works with · not affiliated".
6. **Plate 06, what a valet key can't stop:** the limits from the README, plus links to SECURITY.md, the source and the vulnerability report.
7. **Plate 07, FAQ:** the admin-login question first, as three bullets.
8. **Close:** the install ticket as the primary action, with GitHub as a text link.
