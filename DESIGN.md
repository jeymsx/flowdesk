# FlowDesk design system

The rules every screen follows. If something you need isn't here, add it here
(and to the token or primitive it belongs to) before using it.

Source of truth:

| What | File |
|---|---|
| Colour tokens (light in `:root`, dark in `html.dark`) | `src/index.css` |
| Tailwind mapping, type scale, radii, shadows | `tailwind.config.js` |
| Primitives (Button, IconButton, Input, Modal…) | `src/components/ui/` |
| Focus and press classes | `src/components/ui/focus.ts` |
| Stacking layers | `src/components/ui/layers.ts` |
| Motion curve and durations | `src/components/ui/motion.ts` |
| Page widths and gutter | `src/components/ui/layout.ts` |
| Breakpoints for JS | `src/components/ui/breakpoints.ts` |
| Dialog behaviour (focus, Escape, trap) | `src/hooks/useDialog.ts` |

`npm run lint` enforces part of this (no arbitrary text sizes, no console, hooks
rules); the rest is review.

## Colour

Use semantic tokens, never raw palette classes (`gray-500`, `white`). Tokens are
RGB channels, so opacity modifiers work: `bg-surface/80`. Tokens marked fixed-alpha
in `tailwind.config.js` must not take `/NN`.

**Surfaces:** `bg-app` (shell) · `bg-canvas` (landing) · `bg-surface` (cards, modals) ·
`bg-surface-muted` (inputs, wells) · `bg-surface-subtle` (chips, hover) · `bg-surface-strong`
(tracks, strong hover) · `bg-scrim/50` (overlays).

**Lines:** `border-line` · `border-line-subtle` · `border-line-strong` (inputs, secondary
buttons) · `border-line-heavy` (dashed placeholders).

**Text, strongest to quietest.** Every text token passes WCAG AA (4.5:1) on `surface`
and `app` in both themes:

| Token | Use | Light on white |
|---|---|---|
| `text-fg` | headings, primary text | 17:1 |
| `text-fg-secondary` | body in dense UI | 10:1 |
| `text-fg-muted` | secondary text | 6.6:1 |
| `text-fg-subtle` | meta, captions, timestamps | 5.4:1 |
| `text-fg-faint` | the quietest text allowed (hints) | 4.8:1 |
| `placeholder-fg-placeholder` | placeholders | 4.8:1 |
| `text-fg-icon` | idle icons only (3:1 rule) | 4.0:1 |

**Accent (brand green #22c55e):**
- `bg-accent-500` is a *fill*. Text and icons on it use `text-on-accent` (dark green
  ink, 6.5:1). Never white on accent-500 (2.3:1). The same applies to `bg-success`.
- Accent-coloured text, links and icons on light surfaces use `text-accent-fg`
  (accent-700 light, accent-400 dark, ≥5:1). Not `text-accent-500` (2.2:1).
- Display text ≥24px may use `text-accent-600 dark:text-accent-400` (3.3:1, passes
  the large-text rule): only the landing hero does.
- Links hover with an underline, not a lighter colour.

Data colours (event, tag and chart palettes) live in `src/components/ui/colors.ts`.

## Type

One scale, Tailwind's steps plus one display size. **`text-xs` (12px) is the
minimum.** Arbitrary sizes (`text-[10px]`) fail lint.

| Class | Size | Use |
|---|---|---|
| `text-xs` | 12 | meta, labels, chips, calendar cells |
| `text-sm` | 14 | body in widgets and forms, buttons |
| `text-base` | 16 | body on public pages |
| `text-lg` / `text-xl` | 18 / 20 | widget titles, dialog titles |
| `text-2xl`–`text-4xl` | 24–36 | page and section titles |
| `text-5xl`–`text-7xl` | 48–72 | landing hero |
| `text-9xl` / `text-10xl` | 128 / 160 | 404 numeral only |

Inline `fontSize` is allowed only for values computed at runtime (the focus ring
timer) and must not go below 12.

## Space, radius, elevation

- **Spacing:** Tailwind's 4px scale. Page gutter `GUTTER` (`px-6`); section rhythm
  `py-24` on the landing page, `p-4` inside widgets.
- **Radius:** `rounded-lg` (controls inside widgets), `rounded-xl` (buttons, inputs),
  `rounded-2xl` (cards, modals), `rounded-3xl` (phone sheets), `rounded-4xl` (large
  dialogs), `rounded-full` (pills, avatars). No arbitrary radii.
- **Elevation:** `shadow-sm` (resting cards), `shadow-lg` (popovers, floating
  controls), `shadow-2xl` (modals, sheets). `shadow-showcase` and `shadow-glow` are
  single-purpose.

## Layering

Use the named layers, never a raw number: `z-raised`, `z-sticky`, `z-nav`, `z-sheet`,
`z-fullscreen`, `z-player`, `z-banner`, `z-popover`, `z-menu`, `z-modal`, `z-focus`,
`z-dialog`, `z-picker`, `z-toast`. Inline styles use `LAYERS.<name>` from
`layers.ts`, which is the same table.

## Motion

- Curve: `ease-out` class / `EASE_OUT` (framer) / `EASE_OUT_CSS`, all
  `cubic-bezier(0.23, 1, 0.32, 1)`. On-screen movement uses `ease-in-out`.
- Durations: `DURATION.fast` 150ms (press, hover) · `base` 200ms (popovers, menus) ·
  `slow` 300ms (modals, sheets) · `entrance` 500ms (landing sections only). Tailwind:
  `duration-150/200/300`.
- Press feedback: `PRESS` (`active:scale-[0.97]`). Animate transform and opacity only.
- Reduced motion is global: `MotionConfig reducedMotion="user"` and a CSS rule in
  `index.css`. Don't add per-component checks.

## Layout and breakpoints

- Page content sits in `CONTAINER.page` (6xl), `.content` (5xl), `.narrow` (4xl) or
  `.prose` (3xl), with `GUTTER`. Paragraph measure inside may be `max-w-xl/2xl`.
- Breakpoints are Tailwind's (`sm` 640, `md` 768, `lg` 1024, `xl` 1280). The phone
  layout is "below md": in JS use `useMediaQuery(BELOW_MD)`, never a hand-written query.

## Components

Use the primitive when one fits; extend the primitive (new variant or size) rather
than hand-rolling a lookalike.

| Need | Use |
|---|---|
| Text button | `Button` — `primary` / `secondary` / `soft` / `ghost` / `danger`, sizes `sm` / `md` / `lg`, `loading` |
| Icon-only button | `IconButton` — `label` is required (becomes the accessible name) |
| Text field | `Input` / `Textarea` — `label` required; `hideLabel` for visually hidden |
| Dialog | `Modal` + `ModalHeader` |
| Any other overlay (sheet, drawer, fullscreen, popover) | own markup + `useDialog(panelRef, { open, onClose, trap })`, with `role="dialog"`, `tabIndex={-1}`, a name, and `aria-modal` when trapped |
| Loading | `Spinner` (`label={null}` inside a busy button) |
| Empty list | `EmptyState` |
| Load failure | `ErrorState` with `onRetry` |
| Status label | `Badge` |
| Widget title (icon + name in a widget header) | `WidgetTitle` (`gap="gap-1.5"` for the calendar's tighter header) |
| Popover that closes on an outside click | `useClickOutside([panelRef, triggerRef], open, close)` |
| Today's date that rolls over at midnight | `useDayKey()` |
| XP, level, streak and today's task counts | `useProgressStats()` |
| Error toast from a handler or store | `pushError(message)` from `store/uiStore` |
| Dates as `YYYY-MM-DD`, "does this event fall on / overlap these days" | `toDateStr`, `shiftDate`, `overlapsDates` in `src/lib/dates.ts` |

Composite controls (calendar cells, task rows, tabs, chips, swatches) stay native
`<button>`s but must use `FOCUS_RING` / `FOCUS_RING_OFFSET` from `focus.ts`
(`FOCUS_RING_OFFSET_APP` / `FOCUS_RING_OFFSET_CANVAS` for filled controls on the
app background and the landing page).

## States

Every interactive element has:
- **Hover:** a surface or colour change.
- **Focus-visible:** `FOCUS_RING`. `index.css` also draws a default outline on any
  focusable element, so a forgotten ring is still visible.
- **Active:** `PRESS`.
- **Disabled:** `disabled:opacity-50 disabled:cursor-not-allowed`, one treatment.

Every data view has loading (`Spinner`), empty (`EmptyState`) and error (`ErrorState`)
states.

## Accessibility

- Contrast: the text tokens above; don't put `opacity-*` on text to quieten it.
- Touch: on coarse pointers `index.css` gives every button, link, tab, switch and
  checkbox an invisible hit area of at least 44×44px. Keep controls `position:
  static` or `relative` unless they're deliberately absolute/fixed.
- Names: every icon-only control has a label; every field has a `<label>`.
- Dialogs trap focus, close on Escape and return focus to the opener (`useDialog`).

## Checks

```
npm run lint        # ESLint, zero warnings, design guards included
npm run typecheck   # tsc (strict) over src
npm run build
npm run test:e2e    # Playwright smoke tests (public pages and demo, no backend)
```

CI (`.github/workflows/ci.yml`) runs all four on every push and pull request.
