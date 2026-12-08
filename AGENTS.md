# AGENTS.md — working on Kata UI

Guidance for AI coding agents (Claude, Cursor, Copilot…) and humans.

## Architecture rules

- Components are written once in the agnostic core and bound per framework. Never put styling or behavior inside a framework binding.
- Styles live in plain CSS and target `[data-part]` / `[data-state]` attributes, never framework-specific class names.
- Behavior comes from Zag.js state machines in `@kata-ui/core`.
- Every visual value comes from a token (`var(--kata-…)`). No raw colors, sizes or durations in component CSS.

## Tokens

- Source of truth: `packages/tokens/src/**/*.tokens.json` (W3C DTCG 2025.10). Never edit `dist/`.
- Do not edit `src/primitives/color.tokens.json` by hand: change `scripts/generate-palette.mjs` and run `pnpm --filter @kata-ui/tokens generate:palette`.
- New semantic tokens go in both `src/semantic/light.tokens.json` and `src/semantic/dark.tokens.json`, and must reference primitives.
- After any token change: `pnpm build && pnpm check`. The contrast check must pass.

## Conventions

- pnpm workspaces + Turborepo, Biome for lint and format (`pnpm format`).
- Every user-facing change needs a changeset (`pnpm changeset`).
- Accessibility: WCAG 2.2 AA, WAI-ARIA Authoring Practices patterns, keyboard support, `prefers-reduced-motion`.
