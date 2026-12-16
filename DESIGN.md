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

The landing page lets a developer understand a database boundary by watching a command run. Keep the working terminal the main evidence. The theme in `src/styles/global.css` owns the palette and fonts. Generate the header with `node scripts/design.mjs --write`. Check drift with `node scripts/design.mjs`. Each color name pairs a theme with its CSS variable. Use the variable in code.

## Colors

Match canvas, surface and foreground to the selected theme. The terminal stays dark in both. Keep emerald for active paths and positive results, amber for caution and red for refusal. Always pair status with text. Use the contrasting CTA pair for the primary action.

## Typography

Use Inter for the interface and Geist Mono for commands with ligatures off. Keep the hero balanced, medium weight, line height 1.03 and tracking −0.038em. Follow the existing responsive headline sizes in `src/pages/index.astro`.

## Layout

Use the existing centered max-w-6xl page and max-w-3xl introduction. Keep side padding at 16, 24 and 32 pixels across the existing breakpoints. Put the real command beside the install action. Preserve terminal height as examples change.

## Components

Reuse Header, InstallPill and HeroTerminalDemo. Preserve focus visibility, keyboard activation and the copy result. Existing press feedback scales to 0.97 over 120 ms. Respect reduced motion and provide a readable settled terminal state. Check light and dark at phone and desktop widths.
