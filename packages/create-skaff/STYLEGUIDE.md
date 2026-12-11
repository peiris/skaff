# Skaff TUI style guide

Conventions for every screen of `create-skaff`. The reference system is **shadcn/ui** (Tailwind v4 defaults). Every value below is shadcn's web value translated onto the terminal cell grid with one fixed rounding rule, so the TUI feels like the same design system as the generated app and skaff.dev.

Anything on the Paper canvas or in `src/components` that disagrees with this file is a bug in the canvas or the code, not in the guide.

## 1. The grid

- The unit is the **cell**: 1 column × 1 row. Nothing is sized in pixels.
- Design canvas: Geist Mono 15px, cell = 9 × 20 px. Only for mockups; the terminal picks its own font.
- Canonical viewport: **80 × 24**. Every screen shows all of its content at once at 80 × 24. **Rule: no scrolling regions and no scrollbars inside the TUI, ever** — the terminal's own scrollbar is the only one. A screen that does not fit gets tighter gaps and, last, drops the logo (§4); it is never given a scroll area. Wider terminals only widen lanes; nothing new appears.
- Minimum supported: 80 × 24. Below that, the wizard falls back to one group per screen (not designed yet).

### Converting shadcn sizes to cells

Tailwind unit = 4px. Horizontal cells are ~8px, vertical cells are ~20px.

| Direction | Rule | Examples |
| --- | --- | --- |
| Horizontal (padding, gap, width) | `cols = round(px / 8)`, min 1 if px > 0 | `px-3` 12px → 1 col · `px-4` 16px → 2 · `px-6` 24px → 3 · `gap-2` 8px → 1 · `gap-4` → 2 · `gap-6` → 3 |
| Vertical (padding, gap, height) | `rows = round(px / 20)`, **min 1 if px ≥ 8** | `gap-2` 8px → 1 row · `gap-4` 16px → 1 · `gap-6` 24px → 1 · `space-y-8` 32px → 2 · `py-1` 4px → 0 |
| Control height | `h-8/h-9` (32–36px) → **1 row** of content · `h-10` (40px) → **3 rows of cells, 2 rows visible** (see below) | |

**Visible height ≠ row count.** A terminal draws box-drawing lines through the vertical centre of their row, so a 3-row bordered box (`╭─╮` / text / `╰─╯`) shows a rectangle exactly **2 rows (40px) tall** with half a row of air above and below. Likewise a 3-row filled control built from `▄` (lower-half block, accent foreground) / label row with accent background / `▀` (upper-half block) shows a solid 40px block. Both work in every terminal; they are the shadcn `h-10` equivalents.

**Mock convention (Paper):** any 3-row control is drawn as a 60px frame with 10px of transparent inset top and bottom and the visible 40px box inside, so the canvas shows what the terminal shows.
| Radius | `rounded-md` and up → `borderStyle="rounded"` (╭╮╰╯) · `rounded-none` → `"single"` | |
| Border width | 1px → 1 cell of box-drawing characters | |

The vertical minimum of 1 row is deliberate: a terminal cannot draw 8px, and 0 rows reads as "glued together". shadcn's `gap-2` between a label and its control is therefore always one blank row.

## 2. Colour

Terminals have no opacity. Hierarchy is done with colour steps only. Semantic names map 1:1 to shadcn tokens.

| Token | Hex | shadcn equivalent | Use |
| --- | --- | --- | --- |
| `bg` | terminal default | `background` | never painted; the terminal's own background |
| `surface` | `#161616` | `muted` / `secondary` | selected row band, secondary button, selected card fill |
| `rule` | `#262626` | `border` | all inactive borders, progress-bar track |
| `text` | `#f5f5f5` | `foreground` | headings, labels, values, selected option labels |
| `subtle` | `#a3a3a3` | `muted-foreground` | descriptions, unselected option labels, key names in hints |
| `dim` | `#5c5c5c` | `muted-foreground` at 50% | placeholders, hint verbs, pending steps, versions, paths |
| `accent` | `#2997ff` | `primary` | focus ring, current step, primary button, selected marker, cursor |
| `accent-ink` | `#06111f` | `primary-foreground` | text on accent |
| `success` | `#4ade80` | — | completed steps, ✓ |
| `warning` | `#facc15` | — | validation rules, dry-run badge |
| `danger` | `#f87171` | `destructive` | errors, invalid input border |

Rules:
- Exactly one `accent` element per screen carries focus. Everything else that is "on" uses `text` + an accent *marker*, not an accent fill.
- `bold` is the only weight. `bold + text` = heading or focused label. Never bold `dim` or `subtle` text.
- Never use `text` for descriptions; never use `dim` for anything the user must read to proceed.

## 3. Typography

One cell size. Hierarchy = weight × colour × position, plus **small caps** for text that should read smaller.

**Small caps** — helper hints (`ℹ …`, `⚠ …`) and the version string are set in Unicode small capitals: `ʏᴏᴜ ᴄᴀɴ ᴜꜱᴇ . ꜰᴏʀ ᴛʜᴇ ᴄᴜʀʀᴇɴᴛ ꜰᴏʟᴅᴇʀ`. Glyphs sit at x-height, so the line reads ~70 % the size of body text, in every terminal. Mapping in `lib/small-caps.ts`: a–z → `ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ`; digits, punctuation and the `ℹ` / `⚠` icons unchanged. Never for anything the user types, copies or must act on.

**Why not kitty's text-sizing protocol (OSC 66).** It can render real half-height text, but it is implemented only by kitty ≥ 0.40 and foot; Terminal.app and the VS Code terminal were tested and swallow the whole sequence, text included; Ghostty is in progress, tmux has an open PR, WezTerm/iTerm2/Warp have nothing. Users run `npx create-skaff` in whatever terminal they have, so nothing in this TUI depends on OSC 66. Revisit when Ghostty and VS Code ship it. Sources: [spec](https://sw.kovidgoyal.net/kitty/text-sizing-protocol/) · [Ghostty](https://github.com/ghostty-org/ghostty/issues/10333) · [tmux PR](https://github.com/tmux/tmux/pull/5691)

| Role | shadcn | TUI |
| --- | --- | --- |
| Page title | `text-lg font-semibold` | bold `text`, first row of content, optional `dim` detail after two spaces |
| Section label (form group) | `Label` — `text-sm font-medium` | regular `text`, own row, 1 blank row before the control |
| Field description / helper | `text-sm text-muted-foreground` | `subtle` (or `warning` for a validation rule), 1 row directly under the control, indented 1 col |
| Option label | `text-sm font-medium` | `text` when selected, `subtle` when not, bold only when focused |
| Option description | `text-sm text-muted-foreground` | `subtle` when selected, `dim` when not |
| Hint / kbd | `text-xs text-muted-foreground` | key in `subtle`, verb in `dim`, 1 space between, 2 cols between hints |
| Helper hint (`ℹ …`) | `text-xs text-muted-foreground` | small caps, `dim`; icon and text share one colour |
| Helper hint, warning (`⚠ …`) | `text-xs text-warning` | same shape as the info hint — leading icon + small caps — but icon **and** text in `warning`. Used for "bun was not found on this machine", unmet requirements, etc. One hint row per screen: the warning replaces the info hint, never stacks under it |

A hint row is optional. A screen with nothing useful to say shows no hint (Icon library has none); the row is simply omitted, the rest of the block re-centres.

## 4. Layout — one question per screen

Every screen is the same frame, centred horizontally and **aligned to the top**: it starts one row below the top of the terminal (flush when the screen has no row to spare) and any spare rows stay underneath, so the logo and prompt never move between screens of different heights. No header box, no footer box, no breadcrumb; the question is the title and the hint carries any secondary state. `screen-frame.tsx` sets the top padding by hand; nothing is centred vertically.

```
ascii-font "tiny" SKAFF (2 rows, 19 cols)
version, dim, centred under the logo
blank (2 rows; 1 on a tall screen)
prompt, bold text, centred:   Which font do you want to use?
blank
CONTENT  (≤ 9 rows, see below)
hint, small caps, dim, centred  (directly under cards/inputs; 1 blank row above it after a list)
blank (2 rows; 1 on a tall screen)
buttons, large (3 rows, 40px visible): secondary [Esc] Back · 2 cols · primary Continue ↵
```

Fixed cost is 13 rows, so content is normally at most 9 rows with 2 rows of page padding to spare. A screen that needs more gives back the top row, one row of the gap under the logo, then one row of the gap above the buttons: that leaves **13 content rows at 80 × 24**. A screen taller still (Features 17, Theme 17, Font 19 content rows) drops the logo and version, then the gap above the buttons, which leaves **19 content rows at 80 × 24**; the logo is back as soon as the terminal has the rows. `screen-frame.tsx` does this from the terminal height. Nothing scrolls.

| # | Screen | Prompt | Content | Primary |
| --- | --- | --- | --- | --- |
| 1 | Project name | What's the project name? | 44-col input (3 rows) | Continue ↵ (secondary: [Esc] Quit) |
| 2 | Package manager | Which package manager are you using? | 4 choice cards; hint `ℹ detected pnpm 10.4 on this machine` or warning `⚠ bun was not found on this machine` (state 2b) | Continue ↵ |
| 3 | Icon library | Which icon library do you want? | 2 choice cards (14 × 6, same as screen 2), no hint | Continue ↵ |
| 4 | Font | Which font do you want to use? | one column of joined radio option cards, names only, all 9 shown (19 rows; no logo below 29 rows), no hint | Continue ↵ |
| 5 | Features | What should we set up? | one column of joined checkbox option cards, all 8 shown (17 rows; no logo below 28 rows); shadcn/ui and UI SDK are alternatives; hint `ℹ ᴘʀᴇꜱꜱ [Space] ᴛᴏ ꜱᴇʟᴇᴄᴛ ɪᴛᴇᴍꜱ` | Continue ↵ |
| 6 | Theme | Which shadcn/ui preset? | one column of joined radio option cards, all 8 shown (17 rows; no logo below 27 rows), descriptions right-aligned, no hint | Continue ↵ |
| 7 | Review | Ready to generate my-website? | 4-row summary (Project / Design / Features / Always) | ✦ Generate ↵ |
| 8 | Progress | Generating my-website… | 5-row window (2 done · running · 2 pending) + bar row | none; hint says ctrl+c |
| 9 | Done | my-website is ready | 3 numbered next steps | Exit ↵ (only button) |

Lists and summaries sit in a centred 62-col block (option cards: 63 cols). Cards are 14 × 6 cells in a row with 2-col gaps. Within a list: group label (dim) directly above its lanes, no blank rows between groups when the budget is tight.

## 5. Components

Every component is an OpenTUI primitive with props that exist in the installed `@opentui/core` (`box`, `text`, `input`, `scrollbox`, `ascii-font`, `image`). If a value below can't be expressed with those props, the guide is wrong — fix the guide.

### Button — shadcn `h-9 px-4 rounded-md text-sm font-medium`

Two sizes. **Large** (3 rows of cells, 40px visible) is the standard for every screen's Back/Continue pair. **Compact** (1 row) is kept for inline actions only.

| | Compact | Large |
| --- | --- | --- |
| Rows | 1 | 3: `▄…▄` row (accent/surface *foreground*, transparent bg) · label row (accent/surface *background*) · `▀…▀` row |
| Padding | 2 cols | 3 cols |
| Label | bold, centred | bold, centred |
| OpenTUI | `<box paddingLeft={2} paddingRight={2} backgroundColor>` | `<box flexDirection="column">` with three `<text>` rows; the half-block rows are `"▄".repeat(width)` / `"▀".repeat(width)` in the button colour |

Both sizes share the variants below (the colour named is the fill: background on the label row, foreground on the half-block rows).

| | Cells | OpenTUI |
| --- | --- | --- |
| Gap between buttons | 1 col compact · 2 cols large | `gap` |
| `default` | `accent` bg, `accent-ink` text | hover `accentHover` |
| `secondary` | `surface` bg, `text` text; the key prefix `[Esc]` is `subtle` (muted), the verb stays `text` | hover `#262626`; `<text><span fg={subtle}>[Esc]</span> Back</text>` |
| `ghost` | no bg, `subtle` text | hover `surface` |
| `destructive` | `danger` bg, `accent-ink` text | |
| disabled | `surface` bg, `dim` text | |

Labels use `‹ Back`, `Continue ›`, `✦ Generate`, `Exit`, `Quit`. Primary action is always the rightmost.

### Input — shadcn `h-9 px-3 rounded-md border`

**Rule: a text input always has a full border on all four sides.** Never an underline, never side-less. This is non-negotiable; a screen that cannot afford the 3 rows is redesigned, not the input.

| | Cells | OpenTUI |
| --- | --- | --- |
| Box | 3 rows of cells, **40px visible** (lines sit at row centres) | `<box border borderStyle="rounded">` |
| Padding | 1 col | `paddingLeft={1} paddingRight={1}` |
| Width | 32 cols default; max `min(44, contentWidth)` | `width={32}` |
| Border | `rule`; focused `accent`; invalid `danger` | `borderColor` |
| Cursor | 1 col `accent` block | input's cursor colour |
| Placeholder | `dim` | `placeholder` |
| Validation rule | on the label row, 2 cols after the label, `warning` | `<text>` |
| Error | replaces the rule on the label row, `danger` | |

The always-true rule (allowed characters) sits on the label row so it costs no extra row; a live error replaces it in `danger`.

### Label — shadcn `text-sm font-medium`

1 row, `text`, regular weight, followed by **1 blank row** before a text input, **0 rows** before a row of bordered cards (their top border is the gap).

### Option cards — joined radio / checkbox cards (Font, Features, Theme)

One design for all three screens: bordered cards that share their border lines, so there is no gap between them, and every card is on screen at once.

```
╭─────────────────────────────────────────────────────────────╮
│ ◼  Tailwind Typography             ᴘʀᴏꜱᴇ ꜱᴛʏʟᴇꜱ ꜰᴏʀ ᴄᴏɴᴛᴇɴᴛ │
├─────────────────────────────────────────────────────────────┤
│ ◻  Framer Motion                                 ᴀɴɪᴍᴀᴛɪᴏɴꜱ │
╰─────────────────────────────────────────────────────────────╯
```

| | Cells |
| --- | --- |
| Height | 2 rows per grid row + 1 closing line. The shared line is the separator; there is no gap |
| Columns | one: a single-column list, 61-col cells, 63 wide. Features is 17 rows, Theme 17, Font 19. (`option-card-grid.tsx` can draw more columns with `┬ ┼ ┴`; no screen uses that) |
| Padding | 1 col each side of a cell, inside the lines |
| Marker lane | 3 cols: marker + 2 spaces. Radio `●` / `○`, checkbox `◼` / `◻` (`◉` is banned: it renders larger than `○` in most fonts). Ticked or selected `accent`, otherwise `dim` |
| Label lane | 22 cols, fixed |
| Description | optional, **right-aligned** against the cell's right padding, in **small caps and `dim`** whether ticked or not: the smallest, most muted text the grid can draw. Clipped, never wraps. Font has none |
| Lines | `rule`. The active card is marked by the two horizontal rules above and below it in `accent`, running junction to junction, plus a bold `text` label. **Side lines, junctions and corners (`│ ╭ ├ ╰ ╮ ┤ ╯`) always stay `rule`**: horizontal lines sit mid-row, so an accent side bar is a 1-row tick that cannot connect to them, and an accent junction leaks into the neighbouring cards. The active card has **no fill** for the same reason: a 1-row band cannot reach the lines. Exactly one active card per screen |
| Hover | the card under the mouse brightens: label `subtle` → `text`, an empty marker `dim` → `subtle`. **No fill and no line change, ever**: lines sit mid-cell, so a fill cannot line up with them (a text-row band stops short of the lines; a half-block fill notches at the junctions and swallows the active card's accent rule). A click selects (radio) or toggles (checkbox) |
| Radio (Font, Theme) | active = selected (one state): accent lines and accent `●` |
| Checkbox (Features) | active = focused; ticked cards show accent `◼` with `rule` lines |
| Keys | ↑/↓ move through the cards (wrapping) |
| Scrolling | none. No scroll area, no scrollbar (§1 rule) |
| OpenTUI | `components/option-card-grid.tsx`: each line is one `<text>` of box-drawing `<span>`s, each content row a `<box flexDirection="row">` of `│` and cells |

### Choice cards — shadcn `Card` (`rounded-xl border p-6`), used for package manager

```
╭────────────╮
│          ◉ │
│   [logo]   │
│   pnpm     │
╰────────────╯
```

| | Cells |
| --- | --- |
| Size | **14 cols × 6 rows on every screen** (border + 4 interior rows + border) — a card never changes size between screens; this is a rule |
| Padding | 2 cols (`p-6` → 3 cols would overflow 80; 2 is the documented exception) |
| Logo | `<image>` **4 cols × 2 rows** on interior rows 2–3 (36px in Paper), `fit="fit"`, `protocol="auto"` (Kitty/Sixel; block-mark fallback, 2 rows); source from `assets/logos/mono/`. Interior row 1 is left empty for the marker |
| Label | centred, row 4 of the interior; `text` + bold when selected, `subtle` otherwise |
| Marker | `●`/`○` absolutely positioned at interior top-right: first interior row, 1 col in from the right border (`position="absolute"`, `top={0}`, `right={1}`) — the closest cell-aligned match to equal top/right spacing |
| Border | `rule`; selected `accent` + `surface` fill; focused and selected = same look (one state) |
| Gap between cards | 1 col (`gap-2`) |

### Step window — Progress

Same lanes as option rows (3 / 22 / rest), 62 cols. Shows a 5-row window: two completed steps (`✓` success, label subtle, duration dim), the running step (`◐` accent, bold label on a `surface` band, last output line in subtle), two pending (`○`, dim). Scrolls as steps complete. A failed step keeps the band with `⚠` in `danger`; the hint row then carries the last error line in `danger` (plain text, not small caps) and an Exit button appears.

### Summary — Review

4 rows in a 78-col block (the widest block: the Features line is 63 cols when every feature is on), label lane 13 cols in `dim`, values in `text`, secondary values after `  · ` in `subtle`. Rows: Project, Design, Features, Always. Features use their short names (`Typography · Shadcn/ui · Motion · Query · Nuqs · Drizzle · Auth`).

### Next steps — Done

3 rows, number lane 3 cols in `accent`, instruction in `text`.

### Progress bar

Last row of the Progress content block, 1 blank row under the step window, inside the same 62-col block. `━` fills whatever the counter leaves (46 cols for `7 / 11 · 0:48`): done portion `accent`, remainder `rule`, then 1 col and the counter in `subtle`.

### Key notation

Buttons carry their key: `[Esc] Back`, `Continue ↵`, `Exit ↵`. A key named inside a small-caps hint is written like a button key, in brackets and normal letters, one step brighter (`subtle`) than the `dim` sentence: `ℹ ᴘʀᴇꜱꜱ [Space] ᴛᴏ ꜱᴇʟᴇᴄᴛ ɪᴛᴇᴍꜱ`. One instruction per hint; shortcuts that are not named still work (Features: `a` all, `n` none).

### Logo

`<ascii-font font="tiny" text="SKAFF" />` — 2 rows, 19 cols, `text` colour, centred at the top of every screen, version in `dim` centred beneath it. The `block` font is only for the generated landing page.

## 6. Glyph set

Only these characters, so they survive every mono font:

`● ○ ◼ ◻ ✓ ◐ ℹ ⚠ ╭ ╮ ╰ ╯ ├ ┤ ┬ ┴ ┼ │ ─ ━ ‹ › ✦ ⇥ ⎋ ↵ ↑ ↓ ← → ␣ ·`

Logos are images, never emoji. Where the terminal cannot draw pixels (`resolveImageRenderProtocol` → `blocks`) the card prints the logo's block-character mark from the meta (`mark`, same row count as the image) in `text` — the logo is always printed one way or another, never a white slab and never omitted.

## 6a. Monochrome rule

**Every logo and icon is pure `text` white (`#f5f5f5`) on the terminal background. No brand colours, no coloured icons, anywhere in the TUI.** Colour is reserved for the semantic tokens in §2 (accent, success, warning, danger). Logo sources live in `packages/create-skaff/assets/logos/mono/` and are rasterised from the official SVG with every fill replaced by `#f5f5f5`; the coloured originals are never shipped or shown.

## 7. Checklist before putting anything on the canvas or in a PR

1. Does it show everything at once at 80 × 24, with no scroll area or scrollbar, and is it top-aligned? Count the rows: top 1 + logo 3 + gap 2 + prompt 1 + gap 1 + content + hint 1 + gap 2 + buttons 3; content ≤ 9 normally, ≤ 13 with the compact gaps, ≤ 19 without the logo.
2. Is every spacing value one of: 0, 1 row; 1, 2, 3 cols?
3. Is there exactly one `accent` focus element?
4. Are lanes fixed-width (3 / 22 / rest) so rows align across the list?
5. Is every prop something the installed `@opentui/core` exposes? Check `renderables/*.d.ts` in `node_modules`, not memory.
6. Does the Paper mock use the tokens (`--color-*`, `--spacing-col`, `--spacing-row`) rather than raw values?
