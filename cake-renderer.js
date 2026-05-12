const CakeRenderer = (() => {
  const SIZE_PX   = { 6: 160, 8: 200, 10: 240, 12: 280 };
  const SIDE_H    = 30;
  const LAYER_STEP = 28; // px narrower per layer going upward (Tower of Hanoi taper)
  const LAYER_MIN  = 64; // px minimum layer width

  const FLAVOR = {
    vanilla:    { top: '#f5e6c8', side: '#d4bb82' },
    chocolate:  { top: '#6b3a1f', side: '#3e200a' },
    strawberry: { top: '#f7a8b8', side: '#d9607a' },
    coffee:     { top: '#c8a060', side: '#8a6030' },
  };

  // Deterministic pseudo-random [0,1) from an integer seed
  function rng(seed) {
    const x = Math.sin(seed * 9301 + 49297) * 233280;
    return x - Math.floor(x);
  }

  // ---- Decoration creators ----

  function makeChip(i, w) {
    const el = document.createElement('div');
    el.className = 'choc-chip';
    el.style.left = (rng(i * 3 + 1) * (w - 20) + 10).toFixed(1) + 'px';
    el.style.top  = (rng(i * 3 + 2) * 60 + 15).toFixed(1) + '%';
    return el;
  }

  function makeStrawberry(i, w) {
    const ns  = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'strawberry-deco');
    svg.setAttribute('width',   '22');
    svg.setAttribute('height',  '28');
    svg.setAttribute('viewBox', '0 0 22 28');

    const body = document.createElementNS(ns, 'path');
    body.setAttribute('d', 'M11 7C5 7 2 12 2 17C2 23 6 27 11 27C16 27 20 23 20 17C20 12 17 7 11 7Z');
    body.setAttribute('fill', '#e8324a');

    const leaves = document.createElementNS(ns, 'path');
    leaves.setAttribute('d', 'M11 7C9 4 5 5 7 8M11 7C13 4 17 5 15 8M11 7L11 3');
    leaves.setAttribute('stroke', '#2a8c2a');
    leaves.setAttribute('stroke-width', '1.5');
    leaves.setAttribute('fill', 'none');
    leaves.setAttribute('stroke-linecap', 'round');

    svg.appendChild(body);
    [{ x:7,y:15 },{ x:11,y:13 },{ x:15,y:15 },{ x:8,y:20 },{ x:14,y:20 }].forEach(({ x, y }) => {
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', y);
      dot.setAttribute('r', '1');
      dot.setAttribute('fill', 'rgba(255,255,255,0.7)');
      svg.appendChild(dot);
    });
    svg.appendChild(leaves);

    svg.style.left = (8 + (i * 30) % Math.max(w - 36, 10)) + 'px';
    svg.style.top  = '-22px';
    return svg;
  }

  function makeCandle(i, w) {
    const candle = document.createElement('div');
    candle.className = 'candle';
    candle.style.left = (12 + (i * 30) % Math.max(w - 24, 10)) + 'px';

    const flame = document.createElement('div');
    flame.className = 'flame';
    flame.style.animationDelay = ((i * 0.37) % 1.5).toFixed(2) + 's';
    candle.appendChild(flame);
    return candle;
  }

  // ---- Star polygon helper ----

  function starPoints(cx, cy, rx, ry, irx, iry, n = 5) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const angle = (i * Math.PI / n) - Math.PI / 2;
      const ex = (i % 2 === 0) ? rx  : irx;
      const ey = (i % 2 === 0) ? ry  : iry;
      pts.push(`${(cx + ex * Math.cos(angle)).toFixed(2)},${(cy + ey * Math.sin(angle)).toFixed(2)}`);
    }
    return pts.join(' ');
  }

  // ---- Top face per shape ----

  function makeTopFace(shape, w, colors) {
    const h = Math.round(w * 0.36);

    if (shape === 'round' || shape === 'square') {
      const div = document.createElement('div');
      div.className = `layer-top ${shape}`;
      div.style.width           = w + 'px';
      div.style.height          = h + 'px';
      div.style.backgroundColor = colors.top;
      return div;
    }

    // star: wrap SVG in a positioned div so HTML decorations can be appended to it
    const wrapper = document.createElement('div');
    wrapper.className = 'layer-top star';
    wrapper.style.width    = w + 'px';
    wrapper.style.height   = h + 'px';
    wrapper.style.position = 'relative';

    const ns  = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width',   w);
    svg.setAttribute('height',  h);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.style.cssText = 'display:block;position:absolute;top:0;left:0;';

    const poly = document.createElementNS(ns, 'polygon');
    poly.setAttribute('points', starPoints(w / 2, h / 2, w * 0.47, h * 0.46, w * 0.20, h * 0.19));
    poly.setAttribute('fill',         colors.top);
    poly.setAttribute('stroke',       colors.side);
    poly.setAttribute('stroke-width', '1.5');
    svg.appendChild(poly);
    wrapper.appendChild(svg);
    return wrapper;
  }

  // ---- Side face ----

  function makeSideFace(shape, w, colors) {
    const div = document.createElement('div');
    div.className = `layer-side ${shape}`;
    // Round sides are slightly narrower to show curvature
    const sw = (shape === 'round') ? Math.round(w * 0.94) : w;
    div.style.width           = sw + 'px';
    div.style.height          = SIDE_H + 'px';
    div.style.backgroundColor = colors.side;
    return div;
  }

  // ---- Layer builder ----

  function buildLayer(shape, w, colors, isTop, state) {
    const layer = document.createElement('div');
    layer.className = 'cake-layer';

    // Candles are absolute children of .cake-layer (positioned above .layer-top)
    if (isTop) {
      for (let i = 0; i < state.decorations.candles; i++) {
        layer.appendChild(makeCandle(i, w));
      }
    }

    const top = makeTopFace(shape, w, colors);

    if (isTop) {
      for (let i = 0; i < state.decorations.chips;        i++) top.appendChild(makeChip(i, w));
      for (let i = 0; i < state.decorations.strawberries; i++) top.appendChild(makeStrawberry(i, w));
    }

    layer.appendChild(top);
    layer.appendChild(makeSideFace(shape, w, colors));
    return layer;
  }

  // ---- Public API ----

  function render(state) {
    const container = document.getElementById('cake-preview');
    container.innerHTML = '';

    const w      = SIZE_PX[state.size]   ?? SIZE_PX[8];
    const colors = FLAVOR[state.flavor]  ?? FLAVOR.vanilla;

    const stack = document.createElement('div');
    stack.className   = 'cake-stack';
    stack.style.width = (w + 60) + 'px';

    // Append top layer first so it is at the visual top of the flex column.
    // Each layer gets an explicit z-index so upper layers paint above lower ones.
    // i=1 (bottom) is full width; each step up subtracts LAYER_STEP px.
    for (let i = state.layers; i >= 1; i--) {
      const layerW = Math.max(w - (i - 1) * LAYER_STEP, LAYER_MIN);
      const layer = buildLayer(state.shape, layerW, colors, i === state.layers, state);
      layer.style.zIndex = i;
      stack.appendChild(layer);
    }

    container.appendChild(stack);
  }

  return { render };
})();
