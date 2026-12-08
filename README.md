# Kata UI

**型 (kata): a form, defined once and repeated identically.**

Kata UI is an open source design system for productivity apps. Every component is written once as a framework-agnostic core (design tokens, plain CSS, accessible headless behavior) and exposed through thin bindings for React, Vue, Angular and plain HTML. Same anatomy, same props, same look, whatever your stack.

> Status: **phase 0, foundations.** Only `@kata-ui/tokens` exists today. Components start in phase 1.

## Principles

1. **One style, many frameworks.** Tokens and CSS are web standards, written once. Only the binding layer changes per framework.
2. **Keyboard first.** Shortcuts, command palette and keyboard navigation in lists and tables are part of the core.
3. **Adjustable density.** Compact, standard and comfortable, driven by tokens.
4. **Accessible by default.** WCAG 2.2 AA is a release gate, checked in CI.
5. **Themeable without forking.** A theme is a token file.
6. **Readable by humans and AI agents.** Structured docs and an `AGENTS.md`.

## Architecture

```
Applications            TalkNote · UXR · your app
Framework bindings      @kata-ui/react · @kata-ui/vue · @kata-ui/elements (Web Components) · @kata-ui/angular
Agnostic core           @kata-ui/tokens · @kata-ui/css · @kata-ui/core (Zag.js state machines)
```

| Package                              | Status  | Contents                                                            |
| ------------------------------------ | ------- | ------------------------------------------------------------------- |
| [`@kata-ui/tokens`](packages/tokens) | phase 0 | W3C DTCG 2025.10 tokens → CSS variables, JS/TS, Tailwind v4, JSON   |
| `@kata-ui/css`                       | phase 1 | Component styles in plain CSS, targeting `data-part` / `data-state` |
| `@kata-ui/core`                      | phase 1 | Headless behavior (Zag.js), shared component anatomy                |
| `@kata-ui/react`                     | phase 1 | React 19 bindings                                                   |
| `@kata-ui/elements`                  | phase 2 | Web Components (Lit) for plain HTML and Angular                     |
| `@kata-ui/vue`, `@kata-ui/angular`   | phase 3 | Vue 3 and Angular bindings                                          |

## Quick start (tokens)

```bash
pnpm add @kata-ui/tokens
```

```css
@import "@kata-ui/tokens/css";

.card {
  background: var(--kata-color-bg-surface);
  color: var(--kata-color-text-default);
  border-radius: var(--kata-radius-lg);
  box-shadow: var(--kata-shadow-md);
}
```

```html
<html data-kata-theme="talknote" data-kata-mode="dark" data-kata-density="compact">
```

## Development

```bash
pnpm install
pnpm build   # build every package (Turborepo)
pnpm check   # WCAG contrast checks for every theme × mode
pnpm lint    # Biome
pnpm changeset  # describe a change for the next release
```

Open `packages/tokens/preview/index.html` after a build to see the tokens live.

## License

[MIT](LICENSE)
