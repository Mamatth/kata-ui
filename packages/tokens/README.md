# @kata-ui/tokens

Design tokens for [Kata UI](../../README.md), authored in the [W3C Design Tokens format 2025.10](https://www.designtokens.org/tr/2025.10/) and built with [Style Dictionary](https://styledictionary.com).

## Layers

| Layer        | Folder           | Purpose                                 | Example                                   |
| ------------ | ---------------- | --------------------------------------- | ----------------------------------------- |
| Primitives   | `src/primitives` | Raw values, no intent                   | `color.blue.600`, `space.16`, `radius.md` |
| Brand themes | `src/themes`     | Map `color.brand.*` to a primitive ramp | `uxr` → violet, `talknote` → neutral      |
| Semantic     | `src/semantic`   | Intent, one file per mode               | `color.bg.surface`, `color.text.muted`    |
| Density      | `src/density`    | Control sizes per density               | `density.control.height.md`               |

Colors are defined in **OKLCH** (`scripts/generate-palette.mjs` generates the ramps). Semantic tokens only reference primitives, so a theme or a mode never repeats a raw value.

> TalkNote uses a monochrome brand (neutral ramp). UXR uses violet; the exact hue will be tuned to its brand color.

## Outputs

| Import                                     | File                                                                                       |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `@kata-ui/tokens/css`                      | Everything: base, dark mode, densities, themes, accessibility preferences                  |
| `@kata-ui/tokens/css/base.css`             | Primitives + light semantic tokens on `:root`                                              |
| `@kata-ui/tokens/tailwind.css`             | Tailwind v4 `@theme inline` mapping (`bg-surface`, `text-fg-muted`, `border-line-strong`…) |
| `@kata-ui/tokens`                          | JS constants with TypeScript types                                                         |
| `@kata-ui/tokens/json/<theme>-<mode>.json` | Flat resolved values                                                                       |

## Switching theme, mode and density

All switches are attributes on `<html>`:

| Attribute           | Values                   | Default                        |
| ------------------- | ------------------------ | ------------------------------ |
| `data-kata-theme`   | `talknote`, `uxr`        | neutral (blue)                 |
| `data-kata-mode`    | `light`, `dark`          | follows `prefers-color-scheme` |
| `data-kata-density` | `compact`, `comfortable` | standard                       |

`prefers-reduced-motion` sets every duration to `0ms`. `prefers-reduced-transparency` turns the glass material into an opaque surface.

## Accessibility gate

`pnpm check` computes the WCAG 2.2 contrast of 22 text and UI pairs for every theme × mode and fails below 4.5:1 (text) or 3:1 (UI, focus ring).
