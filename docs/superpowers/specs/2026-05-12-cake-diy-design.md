# Cake DIY Webpage — Design Spec

**Date:** 2026-05-12  
**Status:** Approved

---

## Overview

A single-page cake configurator where users build a custom cake from the left panel and see a live pseudo-3D preview on the right. A price total at the bottom updates on every change.

---

## File Structure

```
CakeDIY/
├── index.html          # Layout and markup
├── styles.css          # All styling, pseudo-3D cake CSS, animations
├── app.js              # State management, UI event wiring, price calc
└── cake-renderer.js    # Cake preview rendering (reads state, writes DOM)
```

`app.js` owns the single state object and calls `CakeRenderer.render(state)` on every change. `cake-renderer.js` is a pure renderer — it only reads state and writes to the preview DOM, with no knowledge of prices or UI events.

---

## UI Layout

Two-column layout with a fixed bottom price bar.

**Left panel (scrollable):** Four always-visible sections — Basic, Flavor, Decoration, Text.

**Right panel (sticky):** Cake pseudo-3D preview + text banner below it (only shown when a message is selected).

**Bottom bar:** Total price (left) and a Reset button (right).

### Left Panel Controls

| Section | Controls |
|---|---|
| Basic | Size: button group (6 / 8 / 10 / 12 inches); Layers: number input or +/– (1–5); Shape: icon buttons (○ □ ★) |
| Flavor | Single-select button group: Chocolate, Strawberry, Vanilla, Coffee |
| Decoration | Three rows with +/– quantity counter: Chocolate Chips, Strawberries, Candles |
| Text | Radio group: "Happy Birthday", "I Love You", "Congratulations on Your Promotion", Custom (free text input); Font size slider 12px–24px |

---

## Cake Renderer

The cake preview is built from stacked CSS layers inside a `perspective` container. Each layer has:
- **Top face** — colored ellipse/parallelogram/SVG star depending on shape
- **Side face** — shorter div directly below, same width, slightly darker color, giving depth

Layers stack bottom-to-top. Count matches the `layers` state value.

### Shape Rendering

| Shape | Technique |
|---|---|
| Round | `border-radius: 50%` ellipse |
| Square | CSS `skewX` transform to simulate perspective rectangle |
| Star | Inline SVG `<polygon>` with a 10-point star path |

### Size → Pixel Width

| Inches | Preview width |
|---|---|
| 6" | 160px |
| 8" | 200px |
| 10" | 240px |
| 12" | 280px |

### Flavor → Fill Color

| Flavor | Top face color | Side face color |
|---|---|---|
| Vanilla | `#f5e6c8` | `#e0c99a` |
| Chocolate | `#5c3317` | `#3e2009` |
| Strawberry | `#f7a8b8` | `#e07a90` |
| Coffee | `#c8a97a` | `#a07850` |

### Decorations (on top face of uppermost layer)

- **Chocolate chips** — small dark brown circles (`8px × 8px`), pseudo-randomly positioned using count as a seed (deterministic placement so the preview is stable)
- **Strawberries** — red SVG teardrop shapes, arranged in a row
- **Candles** — thin rect (`6px × 30px`) with a `::after` flame pseudo-element, animated via `@keyframes flicker` (opacity + scale oscillation at ~1.5s cycle)

The renderer fully redraws `#cake-preview` on every state change (no incremental patching).

---

## Text Banner

Displayed as a styled ribbon/tag below the cake preview in the right panel. Appears only when `state.text` is non-empty. Font size is controlled by `state.fontSize` (12–24px). The banner is hidden when no text is selected.

---

## State Object

```js
const state = {
  size: 6,
  layers: 1,
  shape: 'round',
  flavor: 'vanilla',
  decorations: {
    chips: 0,
    strawberries: 0,
    candles: 0,
  },
  text: '',
  fontSize: 16,
};
```

---

## Pricing

All prices defined as constants at the top of `app.js` for easy adjustment.

| Item | Price |
|---|---|
| Base cake 6" | $18.00 |
| Base cake 8" | $24.00 |
| Base cake 10" | $32.00 |
| Base cake 12" | $42.00 |
| Per extra layer (beyond 1) | $5.00 |
| Square shape surcharge | $3.00 |
| Star shape surcharge | $5.00 |
| Flavor: chocolate / strawberry / coffee | $2.00 each |
| Flavor: vanilla | $0.00 |
| Chocolate chips (per unit) | $0.50 |
| Strawberry decoration (per unit) | $1.00 |
| Candle (per unit) | $0.75 |
| Custom text | $2.00 (preset text is free) |

Total = base price + layer surcharge + shape surcharge + flavor surcharge + decoration totals + text surcharge.

---

## Reset

The Reset button restores state to defaults (6", 1 layer, round, vanilla, 0 decorations, no text, 16px font) and re-renders.

---

## Non-Goals

- No backend, no order submission, no persistence
- No mobile-specific layout (desktop-first)
- No accessibility audit beyond semantic HTML
