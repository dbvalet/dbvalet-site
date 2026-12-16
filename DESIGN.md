---
name: dbvalet website
version: alpha
colors:
  dark-bg-canvas: "#060708"
  dark-bg-surface: "#0d0f11"
  dark-bg-terminal: "#090b0d"
  dark-text-primary: "#f7f8f8"
  dark-text-secondary: "#cdd3de"
  dark-text-muted: "#8a909b"
  dark-accent: "#10b981"
  dark-warn: "#f59e0b"
  dark-danger: "#f87171"
  dark-cta-bg: "#f7f8f8"
  dark-cta-text: "#060708"
  light-bg-canvas: "#fbfbfa"
  light-bg-surface: "#ffffff"
  light-bg-terminal: "#0c0e11"
  light-text-primary: "#111214"
  light-text-secondary: "#3b4048"
  light-text-muted: "#646a74"
  light-accent: "#047857"
  light-warn: "#a44c08"
  light-danger: "#c42222"
  light-cta-bg: "#111214"
  light-cta-text: "#ffffff"
typography:
  body:
    fontFamily: "Inter"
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
