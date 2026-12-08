// Vérifie les contrastes WCAG 2.2 de chaque thème et chaque mode. Échoue (code 1) si une paire est sous le seuil.
import { readFile } from "node:fs/promises";
import { parse, wcagContrast } from "culori";

const THEMES = ["neutral", "talknote", "uxr"];
const MODES = ["light", "dark"];
const TEXT = 4.5; // WCAG 1.4.3, texte normal
const UI = 3; // WCAG 1.4.11, composants d'interface et focus

// [premier plan, arrière-plan, seuil]
const PAIRS = [
  ["color-text-default", "color-bg-surface", TEXT],
  ["color-text-default", "color-bg-canvas", TEXT],
  ["color-text-default", "color-bg-subtle", TEXT],
  ["color-text-muted", "color-bg-surface", TEXT],
  ["color-text-muted", "color-bg-canvas", TEXT],
  ["color-text-link", "color-bg-surface", TEXT],
  ["color-text-on-action", "color-action-primary", TEXT],
  ["color-text-on-action", "color-action-primary-hover", TEXT],
  ["color-text-default", "color-action-secondary", TEXT],
  ["color-text-inverse", "color-bg-inverse", TEXT],
  ["color-border-strong", "color-bg-surface", UI],
  ["color-focus-ring", "color-bg-surface", UI],
  ["color-focus-ring", "color-bg-canvas", UI],
  ["color-action-primary", "color-bg-surface", UI],
  ...["success", "warning", "danger", "info"].flatMap((s) => [
    [`color-status-${s}-fg`, `color-status-${s}-bg`, TEXT],
    [`color-status-${s}-fg`, "color-bg-surface", TEXT],
  ]),
];

let failures = 0;
for (const theme of THEMES) {
  for (const mode of MODES) {
    const tokens = JSON.parse(await readFile(new URL(`../dist/json/${theme}-${mode}.json`, import.meta.url), "utf8"));
    const get = (name) => {
      const v = tokens[`kata-${name}`];
      if (!v) throw new Error(`Token introuvable : kata-${name} (${theme}-${mode})`);
      return parse(v);
    };
    for (const [fg, bg, min] of PAIRS) {
      const ratio = wcagContrast(get(fg), get(bg));
      if (ratio < min) {
        failures++;
        console.error(`✗ ${theme}/${mode} : ${fg} sur ${bg} = ${ratio.toFixed(2)} (minimum ${min})`);
      }
    }
  }
}

const total = THEMES.length * MODES.length * PAIRS.length;
if (failures) {
  console.error(`\n${failures} paire(s) sur ${total} sous le seuil WCAG.`);
  process.exit(1);
}
console.log(`✓ ${total} paires de contraste conformes WCAG 2.2 AA (${THEMES.length} thèmes × ${MODES.length} modes).`);
