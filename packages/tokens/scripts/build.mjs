// Build des tokens Kata UI : sources DTCG 2025.10 -> CSS, JS/TS, Tailwind v4, JSON.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import StyleDictionary from "style-dictionary";
import { formattedVariables } from "style-dictionary/utils";

const PREFIX = "kata";
const THEMES = ["neutral", "talknote", "uxr"];
const MODES = ["light", "dark"];
const DENSITIES = ["compact", "comfortable"];
const HEADER = "/* Kata UI : fichier généré par @kata-ui/tokens, ne pas éditer. */\n";

// ---------- Transforms : valeurs DTCG (objets) -> chaînes CSS ----------
const dim = (v) => (v && typeof v === "object" && "unit" in v ? `${v.value}${v.unit}` : v);
const color = (v) => {
  if (!v || typeof v !== "object" || !("colorSpace" in v)) return v;
  const [l, c, h] = v.components;
  const alpha = v.alpha ?? 1;
  return `oklch(${+(l * 100).toFixed(2)}% ${c} ${h}${alpha < 1 ? ` / ${alpha}` : ""})`;
};

StyleDictionary.registerTransform({
  name: "kata/color",
  type: "value",
  transitive: true,
  filter: (t) => t.$type === "color",
  transform: (t) => color(t.$value),
});
StyleDictionary.registerTransform({
  name: "kata/dimension",
  type: "value",
  transitive: true,
  filter: (t) => t.$type === "dimension" || t.$type === "duration",
  transform: (t) => dim(t.$value),
});
StyleDictionary.registerTransform({
  name: "kata/fontFamily",
  type: "value",
  transitive: true,
  filter: (t) => t.$type === "fontFamily",
  // Les familles génériques (sans-serif, system-ui...) ne doivent jamais être entre guillemets.
  transform: (t) =>
    Array.isArray(t.$value) ? t.$value.map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(", ") : t.$value,
});
StyleDictionary.registerTransform({
  name: "kata/cubicBezier",
  type: "value",
  transitive: true,
  filter: (t) => t.$type === "cubicBezier",
  transform: (t) => (Array.isArray(t.$value) ? `cubic-bezier(${t.$value.join(", ")})` : t.$value),
});
StyleDictionary.registerTransform({
  name: "kata/shadow",
  type: "value",
  transitive: true,
  filter: (t) => t.$type === "shadow",
  transform: (t) => {
    const list = Array.isArray(t.$value) ? t.$value : [t.$value];
    return list
      .map((s) =>
        [s.inset ? "inset" : "", dim(s.offsetX), dim(s.offsetY), dim(s.blur), dim(s.spread), color(s.color)]
          .filter(Boolean)
          .join(" "),
      )
      .join(", ");
  },
});

const VALUE_TRANSFORMS = ["kata/color", "kata/dimension", "kata/fontFamily", "kata/cubicBezier", "kata/shadow"];
StyleDictionary.registerTransformGroup({ name: "kata/css", transforms: ["name/kebab", ...VALUE_TRANSFORMS] });
StyleDictionary.registerTransformGroup({ name: "kata/js", transforms: ["name/camel", ...VALUE_TRANSFORMS] });

// ---------- Formats ----------
StyleDictionary.registerFormat({
  name: "kata/css-block",
  format: ({ dictionary, options }) => {
    const vars = formattedVariables({ format: "css", dictionary, outputReferences: true, usesDtcg: true });
    const block = (sel, indent = "") => `${indent}${sel} {\n${vars.replace(/^/gm, indent)}\n${indent}}\n`;
    let out = HEADER + block(options.selector);
    if (options.media) out += `\n${options.media} {\n${block(options.mediaSelector, "  ")}}\n`;
    return out;
  },
});

// Thème Tailwind v4 : expose les tokens sémantiques comme utilitaires (bg-surface, text-fg-muted...).
const TW = [
  [/^color-bg-(.+)$/, "color-$1"],
  [/^color-text-(.+)$/, "color-fg-$1"],
  [/^color-border-(.+)$/, "color-line-$1"],
  [/^color-(action|focus|brand)-(.+)$/, "color-$1-$2"],
  [/^color-status-(\w+)-(.+)$/, "color-$1-$2"],
  [/^radius-(.+)$/, "radius-$1"],
  [/^font-family-(.+)$/, "font-$1"],
  [/^font-size-(.+)$/, "text-$1"],
  [/^shadow-(.+)$/, "shadow-$1"],
  [/^motion-easing-(.+)$/, "ease-$1"],
];
StyleDictionary.registerFormat({
  name: "kata/tailwind",
  format: ({ dictionary }) => {
    const lines = [];
    for (const t of dictionary.allTokens) {
      const bare = t.name.replace(`${PREFIX}-`, "");
      const rule = TW.find(([re]) => re.test(bare));
      if (rule) lines.push(`  --${bare.replace(rule[0], rule[1])}: var(--${t.name});`);
    }
    return `${HEADER}/* Usage : @import "tailwindcss"; @import "@kata-ui/tokens/css"; @import "@kata-ui/tokens/tailwind.css"; */\n@theme inline {\n${lines.join("\n")}\n}\n`;
  },
});

// ---------- Build ----------
const src = (...files) => ["src/primitives/*.tokens.json", ...files.map((f) => `src/${f}.tokens.json`)];
const fromDir = (dir) => (t) => t.filePath.includes(`/${dir}/`);
const cssPlatform = (files) => ({ transformGroup: "kata/css", prefix: PREFIX, buildPath: "dist/", files });
const log = { warnings: "disabled", verbosity: "silent" };

await rm("dist", { recursive: true, force: true });

for (const theme of THEMES) {
  for (const mode of MODES) {
    const base = theme === "neutral" && mode === "light";
    const platforms = {
      json: { ...cssPlatform([{ destination: `json/${theme}-${mode}.json`, format: "json/flat" }]) },
    };
    if (base) {
      platforms.css = cssPlatform([
        { destination: "css/base.css", format: "kata/css-block", options: { selector: ":root" } },
        { destination: "tailwind/theme.css", format: "kata/tailwind" },
      ]);
      platforms.js = {
        transformGroup: "kata/js",
        buildPath: "dist/js/",
        files: [
          { destination: "tokens.js", format: "javascript/es6" },
          { destination: "tokens.d.ts", format: "typescript/es6-declarations" },
        ],
      };
    }
    if (theme === "neutral" && mode === "dark") {
      platforms.css = cssPlatform([
        {
          destination: "css/dark.css",
          format: "kata/css-block",
          filter: fromDir("semantic"),
          options: {
            selector: ':root[data-kata-mode="dark"]',
            media: "@media (prefers-color-scheme: dark)",
            mediaSelector: ':root:not([data-kata-mode="light"])',
          },
        },
      ]);
    }
    if (theme !== "neutral" && mode === "light") {
      platforms.css = cssPlatform([
        {
          destination: `css/themes/${theme}.css`,
          format: "kata/css-block",
          filter: fromDir("themes"),
          options: { selector: `:root[data-kata-theme="${theme}"]` },
        },
      ]);
    }
    const sd = new StyleDictionary({
      source: src(`themes/${theme}`, `semantic/${mode}`, "density/standard"),
      platforms,
      log,
    });
    await sd.buildAllPlatforms();
  }
}

for (const density of DENSITIES) {
  const sd = new StyleDictionary({
    source: src("themes/neutral", "semantic/light", `density/${density}`),
    platforms: {
      css: cssPlatform([
        {
          destination: `css/density/${density}.css`,
          format: "kata/css-block",
          filter: fromDir("density"),
          options: { selector: `:root[data-kata-density="${density}"]` },
        },
      ]),
    },
    log,
  });
  await sd.buildAllPlatforms();
}

// Préférences d'accessibilité de l'utilisateur.
const a11y = `${HEADER}@media (prefers-reduced-motion: reduce) {
  :root, :root[data-kata-mode] {
    --kata-motion-duration-fast: 0ms;
    --kata-motion-duration-base: 0ms;
    --kata-motion-duration-slow: 0ms;
  }
}

@media (prefers-reduced-transparency: reduce) {
  :root, :root[data-kata-mode] {
    --kata-material-glass-background: var(--kata-color-bg-surface);
    --kata-material-glass-border: var(--kata-color-border-default);
    --kata-material-glass-blur: 0px;
    --kata-material-glass-saturate: 1;
  }
}
`;
await writeFile("dist/css/a11y.css", a11y);

// Bundle unique : tout Kata UI en un import.
const parts = [
  "css/base.css",
  "css/dark.css",
  ...DENSITIES.map((d) => `css/density/${d}.css`),
  ...THEMES.filter((t) => t !== "neutral").map((t) => `css/themes/${t}.css`),
  "css/a11y.css",
];
const bundle = await Promise.all(parts.map(async (p) => (await readFile(`dist/${p}`, "utf8")).replace(HEADER, "")));
await mkdir("dist/css", { recursive: true });
await writeFile("dist/css/kata.css", HEADER + bundle.join("\n"));
console.log(
  `@kata-ui/tokens : ${parts.length + 1} fichiers CSS, JS/TS, Tailwind et ${THEMES.length * MODES.length} JSON générés.`,
);
