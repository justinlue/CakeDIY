// ===== PRICES (edit these to adjust costs) =====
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

const MAX_DECO = { chips: 20, strawberries: 8, candles: 10 };

const PRESET_TEXTS = new Set([
  'Happy Birthday',
  'I Love You',
  'Congratulations on Your Promotion',
]);

// ===== STATE =====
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

// ===== PRICING =====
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

// ===== DOM SYNC =====
function syncCounters() {
  document.getElementById('layers-display').textContent       = state.layers;
  document.getElementById('chips-display').textContent        = state.decorations.chips;
  document.getElementById('strawberries-display').textContent = state.decorations.strawberries;
  document.getElementById('candles-display').textContent      = state.decorations.candles;
  document.getElementById('font-size-display').textContent    = state.fontSize;
}

function syncTextBanner() {
  const banner = document.getElementById('text-banner');
  if (state.text) {
    banner.textContent    = state.text;
    banner.style.fontSize = state.fontSize + 'px';
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function syncPrice() {
  document.getElementById('total-price').textContent =
    '$' + calculateTotal(state).toFixed(2);
}

function onChange() {
  CakeRenderer.render(state);
  CroissantRenderer.render(state);
  syncCounters();
  syncTextBanner();
  syncPrice();
}

// ===== EVENT WIRING =====

// Size
document.getElementById('size-buttons').addEventListener('click', e => {
  const btn = e.target.closest('.btn-option');
  if (!btn) return;
  state.size = parseInt(btn.dataset.value, 10);
  document.querySelectorAll('#size-buttons .btn-option').forEach(b =>
    b.classList.toggle('active', b === btn));
  onChange();
});

// Shape
document.getElementById('shape-buttons').addEventListener('click', e => {
  const btn = e.target.closest('.btn-option');
  if (!btn) return;
  state.shape = btn.dataset.value;
  document.querySelectorAll('#shape-buttons .btn-option').forEach(b =>
    b.classList.toggle('active', b === btn));
  onChange();
});

// Flavor
document.getElementById('flavor-buttons').addEventListener('click', e => {
  const btn = e.target.closest('.btn-option');
  if (!btn) return;
  state.flavor = btn.dataset.value;
  document.querySelectorAll('#flavor-buttons .btn-option').forEach(b =>
    b.classList.toggle('active', b === btn));
  onChange();
});

// Layers
document.getElementById('layers-dec').addEventListener('click', () => {
  if (state.layers > 1) { state.layers--; onChange(); }
});
document.getElementById('layers-inc').addEventListener('click', () => {
  if (state.layers < 5) { state.layers++; onChange(); }
});

// Decoration +/− (delegated on document to catch all qty buttons)
document.addEventListener('click', e => {
  const dec = e.target.dataset.dec;
  const inc = e.target.dataset.inc;
  if (dec && dec in state.decorations && state.decorations[dec] > 0) {
    state.decorations[dec]--;
    onChange();
  } else if (inc && inc in state.decorations && state.decorations[inc] < (MAX_DECO[inc] ?? Infinity)) {
    state.decorations[inc]++;
    onChange();
  }
});

// Text radio
document.querySelectorAll('input[name="msg"]').forEach(radio => {
  radio.addEventListener('change', e => {
    const val = e.target.value;
    const customInput = document.getElementById('custom-text-input');
    if (val === '__custom__') {
      customInput.classList.remove('hidden');
      state.text = customInput.value.trim();
    } else {
      customInput.classList.add('hidden');
      state.text = val;
    }
    onChange();
  });
});

document.getElementById('custom-text-input').addEventListener('input', e => {
  state.text = e.target.value.trim();
  onChange();
});

// Font size
document.getElementById('font-size-slider').addEventListener('input', e => {
  state.fontSize = parseInt(e.target.value, 10);
  onChange();
});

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

// Reset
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

// ===== INITIAL RENDER =====
onChange();
