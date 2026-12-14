// apply-dark-mode.mjs
// Run with: node apply-dark-mode.mjs
// Uses only Node's built-in fs/path — no npm install needed.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "src");

// [light_base_token, dark_replacement_token]
const RULES = [
  ["bg-surface-card", "bg-ink-800"],
  ["bg-surface-muted", "bg-ink-700"],
  ["bg-surface", "bg-ink-950"],
  ["text-ink-900", "text-slate-50"],
  ["text-slate-600", "text-slate-300"],
  ["text-slate-500", "text-slate-400"],
  ["border-slate-100", "border-ink-700"],
  ["border-slate-200", "border-ink-700"],
  ["border-slate-50", "border-ink-700"],
  ["border-ink-900", "border-slate-100"],
  ["bg-white", "bg-ink-800"],
  ["bg-slate-50", "bg-ink-800"],
  ["bg-slate-100", "bg-ink-700"],
  ["bg-slate-200", "bg-ink-700"],
  ["divide-slate-50", "divide-ink-700"],
  // accent chip backgrounds
  ["bg-breach-50", "bg-breach-950"],
  ["bg-resolve-50", "bg-resolve-950"],
  ["bg-signal-50", "bg-signal-950"],
  ["border-breach-200", "border-breach-400"],
  ["border-resolve-200", "border-resolve-400"],
  // accent text colors (so text stays legible on dark chip backgrounds)
  ["text-breach-600", "text-breach-400"],
  ["text-resolve-600", "text-resolve-400"],
  ["text-signal-600", "text-signal-400"],
];

const MODIFIERS = ["hover:", "focus:", "disabled:", "group-hover:"];

function buildPattern(base) {
  const modAlt = MODIFIERS.map((m) => m.replace(":", "\\:")).join("|");
  const escapedBase = base.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
  return new RegExp(
    `(?<![\\w-])((?:${modAlt})?)${escapedBase}(?!-)(?!\\w)(\\/\\d+)?`,
    "g"
  );
}

function applyRules(text) {
  for (const [base, darkVal] of RULES) {
    const pattern = buildPattern(base);
    text = text.replace(pattern, (_match, prefix, opacity) => {
      const opacitySuffix = opacity || "";
      const p = prefix || "";
      return `${p}${base}${opacitySuffix} dark:${p}${darkVal}`;
    });
  }
  return text;
}

function walk(dir, changed) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, changed);
    } else if (entry.name.endsWith(".tsx")) {
      const original = fs.readFileSync(full, "utf-8");
      const updated = applyRules(original);
      if (updated !== original) {
        fs.writeFileSync(full, updated, "utf-8");
        changed.push(path.relative(root, full));
      }
    }
  }
}

const changed = [];
walk(root, changed);
console.log(`Modified ${changed.length} files:`);
changed.forEach((f) => console.log(" -", f));