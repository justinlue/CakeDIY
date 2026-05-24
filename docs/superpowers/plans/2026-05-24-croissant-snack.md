# DIY Snack — Croissant Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an opt-in croissant snack configurator (wing flavor + filling) to the CakeDIY left panel, with an SVG preview in the right panel and pricing wired into the running total.

**Architecture:** A new `croissant-renderer.js` IIFE module mirrors `cake-renderer.js` exactly — it exposes only `CroissantRenderer.render(state)` and is called from `onChange()`. State and pricing live in `app.js` alongside the existing cake state. HTML, CSS, and event listeners follow every existing pattern in the codebase.

**Tech Stack:** Vanilla HTML/CSS/JS, inline SVG. No build step. Open `index.html` directly in a browser to verify (`file://` protocol works).

**Note on testing:** This project has no automated test suite. Each task ends with a manual browser verification step in place of a test run.

---

### Task 1: State, Pricing, and calculateTotal in app.js

**Files:**
- Modify: `app.js` (lines 1–43, 158–180)

- [ ] **Step 1: Add `snack` to state**

  In `app.js`, replace the `state` const (lines 22–30) with:

  ```js
  const state = {
    size:    6,
    layers:  1,
    shape:   'round',
    flavor:  'vanilla',
    decorations: { chips: 0, strawberries: 0, candles: 0 },
    text:    '',
    fontSize: 16,
    snack: {
      enabled: false,
      wing:    'chocolate',
      filling: 'plain',
    },
  };
  ```

- [ ] **Step 2: Add snack entries to PRICES**

  Replace the `PRICES` const (lines 1–11) with:

  ```js
  const PRICES = {
    base:         { 6: 18, 8: 24, 10: 32, 12: 42 },
    layerExtra:   5,
    shape:        { round: 0, square: 3, star: 5 },
    flavor:       { vanilla: 0, chocolate: 2, strawberry: 2, coffee: 2 },
    chips:        0.50,
    strawberries: 1.00,
    candles:      0.75,
    customText:   2.00,
    snackBase:    3.50,
    snackFilling: { plain: 0, almond: 1.00, jam: 1.00 },
  };
  ```

- [ ] **Step 3: Extend calculateTotal**

  Replace `calculateTotal` (lines 33–43) with:

  ```js
  function calculateTotal(s) {
    let t = PRICES.base[s.size] ?? PRICES.base[6];
    t += (s.layers - 1) * PRICES.layerExtra;
    t += PRICES.shape[s.shape]   || 0;
    t += PRICES.flavor[s.flavor] || 0;
    t += s.decorations.chips        * PRICES.chips;
    t += s.decorations.strawberries * PRICES.strawberries;
    t += s.decorations.candles      * PRICES.candles;
    if (s.text && !PRESET_TEXTS.has(s.text)) t += PRICES.customText;
    if (s.snack.enabled) {
      t += PRICES.snackBase;
      t += PRICES.snackFilling[s.snack.filling] || 0;
    }
    return t;
  }
  ```

- [ ] **Step 4: Commit**

  ```bash
  git add app.js
  git commit -m "feat: add snack state, pricing, and calculateTotal extension"
  ```

---

### Task 2: HTML Structure

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Add Snack section to left panel**

  After the closing `</section>` of the Text section (after line 138, before `</div><!-- /left-panel -->`), insert:

  ```html
      <!-- Snack -->
      <section class="panel-section">
        <h2>Snack</h2>

        <div class="control-group">
          <button class="btn-option snack-toggle" id="snack-toggle">Add Croissant</button>
        </div>

        <div id="snack-controls" class="snack-controls-disabled">
          <div class="control-group">
            <label class="control-label">Wing Flavor</label>
            <div class="btn-group" id="snack-wing-buttons">
              <button class="btn-option active" data-value="chocolate">Chocolate</button>
              <button class="btn-option" data-value="strawberry">Strawberry</button>
              <button class="btn-option" data-value="matcha">Matcha</button>
            </div>
          </div>

          <div class="control-group">
            <label class="control-label">Filling</label>
            <div class="btn-group" id="snack-filling-buttons">
              <button class="btn-option active" data-value="plain">Plain</button>
              <button class="btn-option" data-value="almond">Almond Cream</button>
              <button class="btn-option" data-value="jam">Jam</button>
            </div>
            <p class="snack-filling-hint">+$1.00 for Almond Cream or Jam</p>
          </div>
        </div>
      </section>
  ```

- [ ] **Step 2: Wrap right panel previews in `.preview-area`**

  Replace the right panel block (lines 142–145):

  ```html
      <!-- ===== RIGHT PANEL ===== -->
      <div class="right-panel">
        <div id="cake-preview"></div>
        <div id="text-banner" class="text-banner hidden"></div>
      </div>
  ```

  With:

  ```html
      <!-- ===== RIGHT PANEL ===== -->
      <div class="right-panel">
        <div class="preview-area">
          <div id="cake-preview"></div>
          <div id="snack-preview"></div>
        </div>
        <div id="text-banner" class="text-banner hidden"></div>
      </div>
  ```

- [ ] **Step 3: Commit**

  ```bash
  git add index.html
  git commit -m "feat: add snack HTML section and preview-area wrapper"
  ```

---

### Task 3: CSS

**Files:**
- Modify: `styles.css`

- [ ] **Step 1: Append snack CSS rules at the end of `styles.css`**

  ```css
  /* ===== SNACK ===== */
  .preview-area {
    display: flex;
    gap: 40px;
    align-items: flex-end;
    justify-content: center;
  }

  #snack-preview {
    display: none;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .snack-toggle {
    width: 100%;
    text-align: center;
  }

  #snack-controls {
    margin-top: 12px;
  }

  .snack-controls-disabled {
    opacity: 0.4;
    pointer-events: none;
  }

  .snack-filling-hint {
    font-size: 0.72rem;
    color: #aaa;
    margin-top: 6px;
  }

  .snack-filling-label {
    font-size: 0.78rem;
    font-style: italic;
    color: #6b4226;
  }
  ```

- [ ] **Step 2: Open `index.html` in a browser and verify layout only (renderer not wired yet)**

  - The Snack section appears at the bottom of the left panel
  - Wing Flavor and Filling controls are visually dimmed
  - The right panel still centers the cake preview correctly
  - The price is unchanged ($18.00 default)

- [ ] **Step 3: Commit**

  ```bash
  git add styles.css
  git commit -m "feat: add snack CSS rules"
  ```

---

### Task 4: Create `croissant-renderer.js`

**Files:**
- Create: `croissant-renderer.js`

- [ ] **Step 1: Create the file with the complete IIFE module**

  ```js
  const CroissantRenderer = (() => {
    const WING = {
      chocolate: { body: '#2c1408', highlight: 'rgba(255,255,255,0.08)' },
      strawberry: { body: '#e8607a', highlight: 'rgba(255,255,255,0.18)' },
      matcha:     { body: '#5a8a3a', highlight: 'rgba(255,255,255,0.15)' },
    };

    const FILLING_LABEL = {
      plain:  'Plain',
      almond: 'Almond Cream',
      jam:    'Jam',
    };

    const ns = 'http://www.w3.org/2000/svg';

    function p(d, attrs) {
      const el = document.createElementNS(ns, 'path');
      el.setAttribute('d', d);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      return el;
    }

    function buildSVG(wing) {
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 200 100');
      svg.setAttribute('width', '200');
      svg.setAttribute('height', '100');

      // Wing paths — drawn before body so body overlaps the inner wing edges cleanly
      const LEFT_WING  = 'M 60,65 C 55,52 38,45 20,35 C 12,30 15,18 24,20 C 36,25 52,42 60,65 Z';
      const RIGHT_WING = 'M 140,65 C 145,52 162,45 180,35 C 188,30 185,18 176,20 C 164,25 148,42 140,65 Z';
      svg.appendChild(p(LEFT_WING,  { fill: wing.body }));
      svg.appendChild(p(RIGHT_WING, { fill: wing.body }));
      // Wing highlights (semi-transparent white overlay for depth)
      svg.appendChild(p(LEFT_WING,  { fill: wing.highlight }));
      svg.appendChild(p(RIGHT_WING, { fill: wing.highlight }));

      // Main body (golden-brown)
      const BODY = 'M 60,65 C 55,40 65,25 100,22 C 135,25 145,40 140,65 C 145,75 130,80 100,78 C 70,80 55,75 60,65 Z';
      svg.appendChild(p(BODY, { fill: '#c8902a' }));

      // Body gloss line
      svg.appendChild(p('M 72,32 C 84,26 116,26 128,32', {
        fill: 'none',
        stroke: 'rgba(255,255,255,0.28)',
        'stroke-width': '3',
        'stroke-linecap': 'round',
      }));

      // Score lines (bakery texture)
      for (const d of [
        'M 78,30 C 76,45 76,60 78,72',
        'M 100,23 C 100,40 100,60 100,77',
        'M 122,30 C 124,45 124,60 122,72',
      ]) {
        svg.appendChild(p(d, {
          fill: 'none',
          stroke: '#a07020',
          'stroke-width': '1.5',
          'stroke-linecap': 'round',
        }));
      }

      return svg;
    }

    function render(state) {
      const container = document.getElementById('snack-preview');
      container.innerHTML = '';

      if (!state.snack.enabled) {
        container.style.display = 'none';
        return;
      }

      container.style.display = 'flex';

      const wing = WING[state.snack.wing] ?? WING.chocolate;
      container.appendChild(buildSVG(wing));

      const label = document.createElement('div');
      label.className = 'snack-filling-label';
      label.textContent = FILLING_LABEL[state.snack.filling] ?? 'Plain';
      container.appendChild(label);
    }

    return { render };
  })();
  ```

- [ ] **Step 2: Commit**

  ```bash
  git add croissant-renderer.js
  git commit -m "feat: add croissant-renderer.js IIFE module"
  ```

---

### Task 5: Wire Events, onChange, Reset, and Script Tag

**Files:**
- Modify: `app.js`
- Modify: `index.html`

- [ ] **Step 1: Add `<script>` tag for `croissant-renderer.js` in `index.html`**

  Find the line `<script src="cake-renderer.js"></script>` near the bottom of `<body>` and insert immediately before it:

  ```html
    <script src="croissant-renderer.js"></script>
  ```

  The required script load order is: `croissant-renderer.js` → `cake-renderer.js` → `app.js`.

- [ ] **Step 2: Call `CroissantRenderer.render` from `onChange` in `app.js`**

  Replace the `onChange` function (lines 70–75):

  ```js
  function onChange() {
    CakeRenderer.render(state);
    CroissantRenderer.render(state);
    syncCounters();
    syncTextBanner();
    syncPrice();
  }
  ```

- [ ] **Step 3: Add snack event listeners in `app.js`**

  After the font-size listener (after line 155, before the Reset listener), insert:

  ```js
  // Snack toggle
  document.getElementById('snack-toggle').addEventListener('click', () => {
    state.snack.enabled = !state.snack.enabled;
    document.getElementById('snack-toggle').classList.toggle('active', state.snack.enabled);
    document.getElementById('snack-controls').classList.toggle('snack-controls-disabled', !state.snack.enabled);
    onChange();
  });

  // Snack wing flavor
  document.getElementById('snack-wing-buttons').addEventListener('click', e => {
    const btn = e.target.closest('.btn-option');
    if (!btn) return;
    state.snack.wing = btn.dataset.value;
    document.querySelectorAll('#snack-wing-buttons .btn-option').forEach(b =>
      b.classList.toggle('active', b === btn));
    onChange();
  });

  // Snack filling
  document.getElementById('snack-filling-buttons').addEventListener('click', e => {
    const btn = e.target.closest('.btn-option');
    if (!btn) return;
    state.snack.filling = btn.dataset.value;
    document.querySelectorAll('#snack-filling-buttons .btn-option').forEach(b =>
      b.classList.toggle('active', b === btn));
    onChange();
  });
  ```

- [ ] **Step 4: Extend the reset handler in `app.js`**

  Replace the entire reset listener (lines 158–180) with:

  ```js
  document.getElementById('reset-btn').addEventListener('click', () => {
    state.size    = 6;
    state.layers  = 1;
    state.shape   = 'round';
    state.flavor  = 'vanilla';
    state.decorations = { chips: 0, strawberries: 0, candles: 0 };
    state.text    = '';
    state.fontSize = 16;
    state.snack   = { enabled: false, wing: 'chocolate', filling: 'plain' };

    document.querySelectorAll('#size-buttons   .btn-option').forEach(b =>
      b.classList.toggle('active', b.dataset.value === '6'));
    document.querySelectorAll('#shape-buttons  .btn-option').forEach(b =>
      b.classList.toggle('active', b.dataset.value === 'round'));
    document.querySelectorAll('#flavor-buttons .btn-option').forEach(b =>
      b.classList.toggle('active', b.dataset.value === 'vanilla'));

    document.querySelector('input[name="msg"][value=""]').checked = true;
    document.getElementById('custom-text-input').value = '';
    document.getElementById('custom-text-input').classList.add('hidden');
    document.getElementById('font-size-slider').value = 16;

    document.getElementById('snack-toggle').classList.remove('active');
    document.getElementById('snack-controls').classList.add('snack-controls-disabled');
    document.querySelectorAll('#snack-wing-buttons .btn-option').forEach(b =>
      b.classList.toggle('active', b.dataset.value === 'chocolate'));
    document.querySelectorAll('#snack-filling-buttons .btn-option').forEach(b =>
      b.classList.toggle('active', b.dataset.value === 'plain'));

    onChange();
  });
  ```

- [ ] **Step 5: Manual verification — open `index.html` in a browser**

  Test each of the following:

  1. The Snack section is at the bottom of the left panel; Wing Flavor and Filling controls are dimmed
  2. Clicking "Add Croissant" highlights the button orange and un-dims the controls
  3. A golden-brown croissant with dark chocolate-colored wing tips appears in the right panel alongside the cake
  4. Switching Wing Flavor to Strawberry turns the wing tips pink; Matcha turns them green
  5. Switching Filling to Almond Cream shows "Almond Cream" below the croissant
  6. Price with snack enabled (default): $18.00 + $3.50 = **$21.50**
  7. Switching Filling to Almond Cream: **$22.50** (+$1.00); Jam: **$22.50**; Plain: **$21.50**
  8. Clicking "Add Croissant" again hides the croissant and returns price to $18.00
  9. Clicking Reset returns all snack controls to defaults (disabled toggle, Chocolate wing, Plain filling)
  10. All existing cake controls (size, shape, flavor, decorations, text) still work unchanged

- [ ] **Step 6: Commit**

  ```bash
  git add app.js index.html
  git commit -m "feat: wire snack events, integrate CroissantRenderer into onChange and reset"
  ```
