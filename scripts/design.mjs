// The theme owns the palette. Keep the human guidance below the front matter.
import { readFileSync, writeFileSync } from "node:fs";
const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const source = read("src/styles/global.css");
const file = read("DESIGN.md");
const tokens = [
  "bg-canvas",
  "bg-surface",
  "bg-terminal",
  "text-primary",
  "text-secondary",
  "text-muted",
  "accent",
  "warn",
  "danger",
  "cta-bg",
  "cta-text",
];
function palette(theme) {
  const css = source.split('[data-theme="' + theme + '"] {')[1]?.split("}")[0];
  return tokens
    .map((key) => {
      const hex = css?.match(
        new RegExp("--" + key + ":\\s*(#[0-9a-fA-F]{6});"),
      )?.[1];
      if (!hex) throw new Error("Missing " + theme + " " + key);
      return "  " + theme + "-" + key + ': "' + hex + '"';
    })
    .join("\n");
}
function type(role, key) {
  const family = source.match(
    new RegExp("--font-" + key + ':\\s*"([^"]+)"'),
  )?.[1];
  if (!family) throw new Error("Missing font " + key);
  return "  " + role + ':\n    fontFamily: "' + family + '"';
}
const header = [
  "---",
  "name: dbvalet website",
  "version: alpha",
  "colors:",
  palette("dark"),
  palette("light"),
  "typography:",
  type("body", "sans"),
  type("code", "mono"),
  "---",
].join("\n");
const body = file.replace(/^---\n[\s\S]*?\n---\n/, "");
if (!body.startsWith("## Overview"))
  throw new Error("Verify the DESIGN.md prose before updating");
const next = header + "\n" + body;
if (process.argv[2] === "--write")
  writeFileSync(new URL("DESIGN.md", root), next);
else if (file !== next)
  throw new Error(
    "Stale DESIGN.md. Run node scripts/design.mjs --write and inspect the changes.",
  );
else console.log("Both palettes and both fonts match global.css");
