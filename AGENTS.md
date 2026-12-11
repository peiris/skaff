<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

# TUI design conventions

Any change to `packages/create-skaff/src/components/**` or to the Paper mockups must follow `packages/create-skaff/STYLEGUIDE.md` (shadcn/ui sizes mapped to the terminal cell grid). Read it before touching layout, spacing, colour, or component shape. The canonical viewport is 80×24; every screen must fit it. The wizard is nine one-question screens, all the same frame, centred horizontally and aligned to the top, never centred vertically (STYLEGUIDE.md §4); content is at most 9 rows, 13 with the compact gaps, or 19 without the logo (STYLEGUIDE.md §4). Only use props that exist in the installed `@opentui/core` typings (`node_modules/.bun/@opentui+core*/node_modules/@opentui/core/renderables/*.d.ts`).

**No-scroll rule:** never build a scrolling region or a scrollbar inside the TUI. Every screen shows all of its options at once at 80×24; the terminal's own scrollbar is the only one. If a screen does not fit, `screen-frame.tsx` tightens the gaps and then drops the logo (STYLEGUIDE.md §4).

**Monochrome rule:** every logo and icon in the TUI is pure white (`#f5f5f5`). No brand colours, no coloured icons anywhere. Logo PNGs come from `packages/create-skaff/assets/logos/mono/` (official SVG, all fills replaced with `#f5f5f5`). Colour is only ever the semantic tokens in the style guide (accent, success, warning, danger).

**Input rule:** every text input has a full border on all four sides (`<box border borderStyle="rounded">`, 3 rows). Never an underline or partial border.

**Small text rule:** hints and the version string are Unicode small caps (`lib/small-caps.ts`), full row height, `dim`. Never use kitty's OSC 66 text-sizing protocol: Terminal.app and the VS Code terminal swallow it, text included. 40px controls are 3-row cells (bordered box, or `▄`/label/`▀` half-block button) — see STYLEGUIDE.md §1 and §5.

## Hard rule: run the CLI after every change

`tsc` does not catch everything — `*.png` imports are declared as modules, so a missing asset only fails at runtime. After **any** change under `packages/create-skaff` (code, assets, config), before reporting it done:

1. `bun run typecheck`
2. `bun run smoke` — launches the real wizard in an 80×24 pty (`scripts/smoke.ts`, Bun only, nothing to install) and walks every screen in dry-run mode; it fails on a crash, a missing prompt, or anything drawn past column 80.
3. For visual changes, also look at the frames (`bun scripts/smoke.ts --shots out/`).

Never claim a change works without step 2 passing on the exact tree that was committed.
