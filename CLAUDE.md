# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the App

No build step. Open `index.html` directly in a browser (`file://` works) or serve it with any static server:

```bash
npx serve .
# or
python -m http.server 8080
```

There are no tests, no linter config, and no package.json.

## Architecture

Four files, no framework, no dependencies.

| File | Role |
|---|---|
| `index.html` | All markup. Every DOM ID and `data-*` attribute is the contract between HTML and JS. |
| `styles.css` | All styles — layout, controls, pseudo-3D cake layers, decoration elements, candle flame animation. |
| `cake-renderer.js` | Pure renderer IIFE. Exposes only `CakeRenderer.render(state)`. Reads state, writes DOM. Knows nothing about pricing or events. |
| `app.js` | Owns `state`, `PRICES`, all event listeners, `calculateTotal`, and DOM sync. Calls `CakeRenderer.render(state)` on every change via `onChange()`. |

**Data flow:** every user interaction mutates `state` → calls `onChange()` → `CakeRenderer.render(state)` rebuilds `#cake-preview` from scratch → `syncCounters/syncTextBanner/syncPrice` update display elements.

## Key Conventions

**Prices** are defined at the top of `app.js` in the `PRICES` constant. To adjust costs, edit only that object.

**Preset texts** (free of charge) are in the `PRESET_TEXTS` Set in `app.js`. Any non-empty `state.text` not in that set incurs `PRICES.customText`. If you add a radio option in `index.html`, add the exact string value to `PRESET_TEXTS` too.

**Decoration buttons** use `data-dec="<key>"` / `data-inc="<key>"` attributes, handled by a single delegated listener on `document`. The key must match a property of `state.decorations`.

**Pseudo-3D cake layers** in the renderer: each layer is a `.cake-layer` flex column containing a `.layer-top` div/SVG (top surface) and a `.layer-side` div (depth). Layers are appended top-to-bottom in the flex column with descending `z-index` so upper layers paint over lower ones. The star shape wraps its SVG in a positioned `div` so that HTML decoration children (chips, strawberries) can use CSS absolute positioning — appending HTML to an SVG element does not work.

**Chip placement** uses a deterministic `rng(seed)` (sin-based hash) so decoration positions are stable across re-renders for the same count.

**Layout** is desktop-only (340px fixed left column). No responsive breakpoints. Viewports below ~440px will overflow.
