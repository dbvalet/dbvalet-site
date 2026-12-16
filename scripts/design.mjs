// The theme owns the palette. Keep the human guidance below the front matter.
import { readFileSync, writeFileSync } from "node:fs";
const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const source = read("src/styles/global.css");
const file = read("DESIGN.md");
// Themed tokens are light-dark(light, dark) in :root; the terminal and the claim tag keep one value.
const themed = [
  "paper",
  "paper-raised",
  "ink",
  "ink-2",
  "muted",
  "rule",
  "brass",
  "brass-wash",
  "steel-wash",
  "stamp-red",
  "ok",
  "warn",
];
const fixed = ["term-bg", "term-text", "term-dim", "tag-paper", "tag-ink"];
const hex = "(#[0-9a-fA-F]{6})";
const rootBlock = source.split(":root {")[1]?.split("}")[0] ?? "";
const inverseBlock = source.split(".inverse {")[1]?.split("}")[0] ?? "";
const inverseRequired = [
  "paper",
  "paper-raised",
  "ink",
  "ink-2",
  "muted",
  "rule",
  "rule-soft",
  "brass",
  "ok",
  "warn",
  "stamp-red",
];
for (const key of inverseRequired) {
  if (!new RegExp("--" + key + ":\\s*light-dark\\(" + hex + ",\\s*" + hex + "\\);").test(inverseBlock)) {
    throw new Error("Missing .inverse token --" + key);
  }
}
function palette(theme) {
  return themed
    .map((key) => {
      const pair = rootBlock.match(
        new RegExp("--" + key + ":\\s*light-dark\\(" + hex + ",\\s*" + hex + "\\);"),
      );
      if (!pair) throw new Error("Missing " + key);
      return "  " + theme + "-" + key + ': "' + pair[theme === "light" ? 1 : 2] + '"';
    })
    .join("\n");
}
function constants() {
  return fixed
    .map((key) => {
      const value = rootBlock.match(new RegExp("--" + key + ":\\s*" + hex + ";"))?.[1];
      if (!value) throw new Error("Missing " + key);
      return "  " + key + ': "' + value + '"';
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
  palette("light"),
  palette("dark"),
  constants(),
  "typography:",
  type("display", "display"),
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
else console.log("Both palettes, the fixed materials and all three fonts match global.css");
