// Génère les rampes de couleurs primitives en OKLCH (format DTCG 2025.10).
// Usage : pnpm --filter @kata-ui/tokens generate:palette
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { formatHex, toGamut } from "culori";

const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
// Courbe de luminance des rampes colorées, et courbe plus contrastée pour les neutres (fonds sombres profonds).
const chromaticLightness = [0.985, 0.96, 0.92, 0.86, 0.76, 0.65, 0.54, 0.47, 0.4, 0.32, 0.24];
const neutralLightness = [0.985, 0.967, 0.922, 0.87, 0.708, 0.556, 0.439, 0.371, 0.269, 0.205, 0.145];
const chromaCurve = [0.12, 0.22, 0.42, 0.62, 0.84, 1, 1, 0.9, 0.76, 0.6, 0.46];

// Teinte (h) et chroma maximal (c) de chaque rampe.
const ramps = {
  neutral: { h: 265, c: 0.014 },
  blue: { h: 258, c: 0.2 },
  violet: { h: 292, c: 0.2 },
  teal: { h: 190, c: 0.12 },
  green: { h: 150, c: 0.16 },
  amber: { h: 70, c: 0.17 },
  red: { h: 25, c: 0.2 },
};

const toSrgb = toGamut("rgb", "oklch");
const round = (n, d = 4) => Number(n.toFixed(d));

const color = {
  white: tok(1, 0, 0),
  black: tok(0, 0, 0),
};

for (const [name, { h, c }] of Object.entries(ramps)) {
  color[name] = {};
  steps.forEach((step, i) => {
    const lightness = name === "neutral" ? neutralLightness : chromaticLightness;
    color[name][step] = tok(lightness[i], c * chromaCurve[i], h);
  });
}

function tok(l, c, h) {
  const inGamut = toSrgb({ mode: "oklch", l, c, h });
  return {
    $value: {
      colorSpace: "oklch",
      components: [round(l), round(inGamut.c ?? c), h],
      alpha: 1,
      hex: formatHex(inGamut),
    },
  };
}

const out = {
  $schema: "https://www.designtokens.org/schemas/2025.10/format.json",
  color: {
    $type: "color",
    $description: "Primitives de couleur, générées par scripts/generate-palette.mjs. Ne pas éditer à la main.",
    ...color,
  },
};
const target = fileURLToPath(new URL("../src/primitives/color.tokens.json", import.meta.url));
writeFileSync(target, `${JSON.stringify(out, null, 2)}\n`);
console.log(`Palette écrite dans ${target}`);
