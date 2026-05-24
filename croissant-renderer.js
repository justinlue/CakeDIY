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
