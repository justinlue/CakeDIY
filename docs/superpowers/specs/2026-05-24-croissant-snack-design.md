# DIY Snack — Croissant Feature Design

**Date:** 2026-05-24
**Status:** Approved

---

## Overview

Add a "Snack" section to the CakeDIY left panel that lets users configure a croissant alongside their cake order. The croissant is opt-in (toggled on/off), configurable by wing flavor and filling, rendered as an SVG in a second preview area in the right panel, and included in the running price total.

---

## Architecture

### New file

| File | Role |
|---|---|
| `croissant-renderer.js` | New IIFE module. Exposes only `CroissantRenderer.render(state)`. Builds the croissant SVG from scratch on every call. Knows nothing about pricing or events. |

### Modified files

| File | Change |
|---|---|
| `app.js` | Add `snack` to `state`; add `PRICES.snackBase` and `PRICES.snackFilling`; extend `calculateTotal()`; add event listeners for toggle, wing, and filling buttons; reset covers `snack` sub-object |
| `index.html` | Add Snack `<section>` in left panel; wrap `#cake-preview` and `#snack-preview` in `.preview-area`; add `#snack-preview` div |
| `styles.css` | Add `.preview-area` flex layout; add `.snack-controls-disabled` dimming rule; add `.snack-filling-hint` muted label style; add `.snack-toggle` button styles |

---

## State

New `snack` sub-object added to `state` in `app.js`:

```js
snack: {
  enabled:  false,
  wing:     'chocolate',   // 'chocolate' | 'strawberry' | 'matcha'
  filling:  'plain',       // 'plain' | 'almond' | 'jam'
}
```

Reset restores these exact defaults.

---

## Pricing

New entries in `PRICES`:

```js
snackBase:    3.50,
snackFilling: { plain: 0, almond: 1.00, jam: 1.00 },
```

`calculateTotal()` adds `PRICES.snackBase + PRICES.snackFilling[s.snack.filling]` only when `s.snack.enabled === true`.

---

## Left Panel — Snack Section

A new `<section class="panel-section">` is appended below the Text section.

**Structure:**
1. **Toggle button** — labeled "Add Croissant". Clicking it flips `state.snack.enabled`. When `false`, a wrapper div around the wing/filling controls receives class `snack-controls-disabled` (`opacity: 0.4; pointer-events: none`).
2. **Wing Flavor** — `btn-group` with three `.btn-option` buttons:
   - `Chocolate` (`data-value="chocolate"`)
   - `Strawberry` (`data-value="strawberry"`)
   - `Matcha` (`data-value="matcha"`)
3. **Filling** — `btn-group` with three `.btn-option` buttons:
   - `Plain` (`data-value="plain"`)
   - `Almond Cream` (`data-value="almond"`)
   - `Jam` (`data-value="jam"`)
4. **Price hint** — muted text below the filling buttons: "+$1.00 for Almond Cream or Jam"

Event wiring uses the existing delegated listener pattern in `app.js` — separate listeners on the wing and filling `btn-group` containers.

---

## Right Panel — Preview Layout

`#cake-preview` and `#snack-preview` are siblings inside a new `.preview-area` wrapper:

```html
<div class="preview-area">
  <div id="cake-preview"></div>
  <div id="snack-preview"></div>
</div>
```

`.preview-area` CSS:

```css
display: flex;
gap: 40px;
align-items: flex-end;
justify-content: center;
```

`#snack-preview` CSS (when visible):

```css
display: flex;
flex-direction: column;
align-items: center;
gap: 8px;
```

`#snack-preview` is `display: none` by default. `CroissantRenderer.render(state)` sets it to `display: flex` when `state.snack.enabled` is true and hides it when false. The text banner remains below `.preview-area`, full-width, unchanged.

---

## `croissant-renderer.js` — Rendering

IIFE module, same structure as `cake-renderer.js`. Exposes `CroissantRenderer.render(state)`.

### Wing color map

```js
const WING = {
  chocolate: { body: '#2c1408', glaze: '#1a0800', highlight: 'rgba(255,255,255,0.08)' },
  strawberry: { body: '#e8607a', glaze: '#c84060', highlight: 'rgba(255,255,255,0.18)' },
  matcha:     { body: '#5a8a3a', glaze: '#3d6128', highlight: 'rgba(255,255,255,0.15)' },
};
```

### SVG shape (viewBox 120×80)

- **Body:** crescent/arc center in warm golden-brown (`#c8902a`)
- **Wings:** two tapered curved `<path>` elements using cubic Bézier curves, filled with `WING[state.snack.wing].body`
- **Glaze overlay:** semi-transparent `<path>` on each wing for depth, using `WING[state.snack.wing].highlight`
- **Filling label:** `<div>` below the SVG showing the filling name in muted italic text (e.g., "Almond Cream")

### Render logic

```
render(state):
  container = #snack-preview
  if !state.snack.enabled → clear container, hide it, return
  clear container, show container
  build SVG with wing paths colored from WING[state.snack.wing]
  append filling label div
  append SVG + label to container
```

Rebuild-from-scratch on every call — no diffing, same as cake renderer.

---

## Data Flow

```
user interaction → mutates state.snack.*
→ onChange()
→ CakeRenderer.render(state)       (unchanged)
→ CroissantRenderer.render(state)  (new)
→ syncCounters() / syncPrice()     (extended)
```

---

## Out of Scope

- Quantity selector (not in this version)
- Additional snack types beyond croissant
- Responsive layout
