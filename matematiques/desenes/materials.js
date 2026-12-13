/* Les desenes · materials per veure un número de maneres diferents:
   palets i paquets de 10, bloc multibase, marcs de 10, regletes, àbac i diners.
   També la recta numèrica i el taulell del 100. Tot és SVG i s'adapta a la pantalla. */
'use strict';
(function (M) {
  const { h, svg } = M;
  const MAT = M.MAT = {};

  /* Colors de les regletes (Cuisenaire) */
  const REG = { 1: '#f4f1e8', 2: '#e5484d', 3: '#7bc96f', 4: '#c060c0', 5: '#f2c94c', 6: '#2e8b57', 7: '#4a4a4a', 8: '#8b5a2b', 9: '#3d6fd8', 10: '#ff8a3d' };

  const parts = n => ({ c: Math.floor(n / 100), d: Math.floor((n % 100) / 10), u: n % 10 });
  M.parts = parts;

  /* Contenidor comú: tres grups (centenes, desenes, unitats) que es poden ressaltar a les pistes */
  function box(kind, n, groups, opts = {}) {
    const el = h('div', { class: 'mat mat-' + kind + (opts.small ? ' small' : ''), role: 'img', 'aria-label': opts.label || 'Material' });
    for (const [cls, items] of groups) if (items.length) el.append(h('div', { class: 'grp ' + cls }, items));
    return el;
  }
  const many = (k, f) => Array.from({ length: k }, (_, i) => f(i));

  /* ---------- Palets i paquets de 10 ---------- */
  function palet(i = 0) {
    return svg('svg', { class: 'it palet', viewBox: '0 0 10 64', width: 10, height: 64, 'aria-hidden': 'true' },
      svg('rect', { x: 2, y: 4, width: 6, height: 58, rx: 3, fill: i % 2 ? '#e6b062' : '#ebb96f', stroke: '#b9853c', 'stroke-width': 1 }),
      svg('ellipse', { cx: 5, cy: 5, rx: 3, ry: 2, fill: '#f7d79c' }));
  }
  function paquet() {
    const g = [];
    for (let i = 0; i < 10; i++) g.push(svg('rect', { x: 2 + i * 4.4, y: 4, width: 5, height: 58, rx: 2.5, fill: i % 2 ? '#e6b062' : '#ebb96f', stroke: '#b9853c', 'stroke-width': .8 }));
    return svg('svg', { class: 'it paquet', viewBox: '0 0 50 66', width: 50, height: 66, 'aria-hidden': 'true' }, g,
      svg('rect', { x: 0, y: 27, width: 50, height: 9, rx: 3, fill: '#e5484d' }),
      svg('rect', { x: 0, y: 29.5, width: 50, height: 2, fill: '#ff8b8f' }));
  }
  function paquetGran() {
    const g = [];
    for (let k = 0; k < 10; k++) for (let i = 0; i < 4; i++) g.push(svg('rect', { x: 3 + k * 9.6 + i * 2.2, y: 4, width: 2.6, height: 58, rx: 1.3, fill: (k + i) % 2 ? '#e6b062' : '#ebb96f' }));
    for (let k = 0; k < 10; k++) g.push(svg('rect', { x: 3 + k * 9.6, y: 29, width: 9, height: 5, fill: '#e5484d' }));
    return svg('svg', { class: 'it paquet-gran', viewBox: '0 0 104 66', width: 104, height: 66, 'aria-hidden': 'true' }, g,
      svg('rect', { x: 0, y: 18, width: 104, height: 6, rx: 3, fill: '#3d6fd8' }), svg('rect', { x: 0, y: 42, width: 104, height: 6, rx: 3, fill: '#3d6fd8' }));
  }
  MAT.palets = (n, o = {}) => {
    const { c, d, u } = parts(n);
    return box('palets', n, [['g-c', many(c, paquetGran)], ['g-d', many(d, paquet)], ['g-u', fives(u, palet)]], o);
  };
  /* Paquets i palets solts tal com estan (encara que hi hagi 10 o més de solts) */
  MAT.paletsSolts = (d, u, o = {}) => box('palets', d * 10 + u, [['g-d', many(d, paquet)], ['g-u', fives(u, palet)]], o);
  /* Les unites soltes s'agrupen de 5 en 5 perquè es vegin millor */
  function fives(u, f) {
    const out = [];
    for (let i = 0; i < u; i += 5) out.push(h('span', { class: 'five' }, many(Math.min(5, u - i), k => f(i + k))));
    return out;
  }

  /* ---------- Bloc multibase ---------- */
  const SQ = 13;
  function cub() { return svg('svg', { class: 'it cub', viewBox: `0 0 ${SQ + 2} ${SQ + 2}`, width: SQ + 2, height: SQ + 2, 'aria-hidden': 'true' }, svg('rect', { x: 1, y: 1, width: SQ, height: SQ, rx: 2, fill: '#ffd166', stroke: '#c99a1d' })); }
  function barra() {
    return svg('svg', { class: 'it barra', viewBox: `0 0 ${SQ + 2} ${SQ * 10 + 2}`, width: SQ + 2, height: SQ * 10 + 2, 'aria-hidden': 'true' },
      many(10, i => svg('rect', { x: 1, y: 1 + i * SQ, width: SQ, height: SQ, fill: '#7bc96f', stroke: '#3f8f35' })));
  }
  function placa() {
    const g = [];
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) g.push(svg('rect', { x: 1 + c * SQ, y: 1 + r * SQ, width: SQ, height: SQ, fill: '#5fa8f5', stroke: '#2a6fb8' }));
    return svg('svg', { class: 'it placa', viewBox: `0 0 ${SQ * 10 + 2} ${SQ * 10 + 2}`, width: SQ * 10 + 2, height: SQ * 10 + 2, 'aria-hidden': 'true' }, g);
  }
  MAT.multibase = (n, o = {}) => {
    const { c, d, u } = parts(n);
    return box('multibase', n, [['g-c', many(c, placa)], ['g-d', many(d, barra)], ['g-u', fives(u, cub)]], o);
  };

  /* ---------- Marcs de 10 ---------- */
  function marc(k) {
    const cells = [];
    for (let i = 0; i < 10; i++) {
      const x = 2 + (i % 5) * 18, y = 2 + Math.floor(i / 5) * 18;
      cells.push(svg('rect', { x, y, width: 18, height: 18, fill: '#fff', stroke: '#5b5bd6', 'stroke-width': 1.5 }));
      if (i < k) cells.push(svg('circle', { cx: x + 9, cy: y + 9, r: 6.3, fill: k === 10 ? '#5b5bd6' : '#ff6b6b' }));
    }
    return svg('svg', { class: 'it marc', viewBox: '0 0 94 40', width: 94, height: 40, 'aria-hidden': 'true' }, cells);
  }
  MAT.marcs = (n, o = {}) => {
    const t = Math.floor(n / 10), u = n % 10;
    return box('marcs', n, [['g-d', many(t, () => marc(10))], ['g-u', u ? [marc(u)] : []]], o);
  };
  MAT.marc = marc;

  /* ---------- Regletes ---------- */
  function regleta(v) {
    const w = v * 16;
    return svg('svg', { class: 'it regleta', viewBox: `0 0 ${w + 2} 18`, width: w + 2, height: 18, 'aria-hidden': 'true' },
      svg('rect', { x: 1, y: 1, width: w, height: 16, rx: 3, fill: REG[v], stroke: v === 1 ? '#aaa58f' : 'rgba(0,0,0,.35)' }),
      many(v - 1, i => svg('line', { x1: 1 + (i + 1) * 16, y1: 3, x2: 1 + (i + 1) * 16, y2: 15, stroke: 'rgba(0,0,0,.12)' })));
  }
  MAT.regletes = (n, o = {}) => {
    const { c, d, u } = parts(n);
    return box('regletes', n, [['g-c', many(c, () => h('span', { class: 'reg-100' }, many(10, () => regleta(10))))], ['g-d', many(d, () => regleta(10))], ['g-u', u ? [regleta(u)] : []]], o);
  };

  /* ---------- Àbac ---------- */
  MAT.abac = (n, o = {}) => {
    const { c, d, u } = parts(n);
    const cols = o.centenes || c ? [['C', c, '#3d6fd8'], ['D', d, '#ff8a3d'], ['U', u, '#22a06b']] : [['D', d, '#ff8a3d'], ['U', u, '#22a06b']];
    const W = cols.length * 46 + 10, H = 170;
    const g = [svg('rect', { x: 2, y: 150, width: W - 4, height: 10, rx: 4, fill: '#8b5a2b' })];
    cols.forEach(([lbl, k, col], i) => {
      const x = 28 + i * 46;
      g.push(svg('rect', { x: x - 2, y: 10, width: 4, height: 140, fill: '#a0784c' }));
      for (let b = 0; b < k; b++) g.push(svg('ellipse', { class: 'bead g-' + lbl.toLowerCase(), cx: x, cy: 143 - b * 13, rx: 15, ry: 6.3, fill: col, stroke: 'rgba(0,0,0,.25)' }));
      g.push(svg('text', { x, y: 168, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#2b2d42' }, lbl));
    });
    const el = h('div', { class: 'mat mat-abac' + (o.small ? ' small' : ''), role: 'img', 'aria-label': o.label || 'Àbac' },
      svg('svg', { viewBox: `0 0 ${W} ${H + 4}`, width: W, height: H + 4, 'aria-hidden': 'true' }, g));
    return el;
  };

  /* ---------- Diners: bitllets de 10 €, monedes d'1 € i bitllets de 100 € ---------- */
  function bitllet(v) {
    const col = v === 100 ? '#5fb36b' : '#e8776a';
    return svg('svg', { class: 'it bitllet', viewBox: '0 0 64 34', width: 64, height: 34, 'aria-hidden': 'true' },
      svg('rect', { x: 1, y: 1, width: 62, height: 32, rx: 4, fill: col, stroke: 'rgba(0,0,0,.3)' }),
      svg('rect', { x: 5, y: 5, width: 54, height: 24, rx: 3, fill: 'none', stroke: 'rgba(255,255,255,.6)' }),
      svg('text', { x: 32, y: 23, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#fff' }, v + ' €'));
  }
  function moneda() {
    return svg('svg', { class: 'it moneda', viewBox: '0 0 26 26', width: 26, height: 26, 'aria-hidden': 'true' },
      svg('circle', { cx: 13, cy: 13, r: 12, fill: '#c9ccd6', stroke: '#8d92a3' }), svg('circle', { cx: 13, cy: 13, r: 8, fill: '#e2b13c' }),
      svg('text', { x: 13, y: 17, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 900, fill: '#6b4e00' }, '1'));
  }
  MAT.diners = (n, o = {}) => {
    const { c, d, u } = parts(n);
    return box('diners', n, [['g-c', many(c, () => bitllet(100))], ['g-d', many(d, () => bitllet(10))], ['g-u', fives(u, moneda)]], o);
  };

  MAT.palet = palet; MAT.paquet = paquet; MAT.paquetGran = paquetGran; MAT.cub = cub; MAT.barra = barra; MAT.placa = placa; MAT.regleta = regleta; MAT.bitllet = bitllet; MAT.moneda = moneda;

  /* Noms i icones per triar el material */
  M.MATERIALS = [
    { id: 'palets', nom: 'Palets', e: '🪵', d: 'paquet', dd: 'paquets', u: 'palet', uu: 'palets' },
    { id: 'multibase', nom: 'Multibase', e: '🧱', d: 'barra', dd: 'barres', u: 'cub', uu: 'cubs' },
    { id: 'marcs', nom: 'Marcs de 10', e: '🔲', d: 'marc ple', dd: 'marcs plens', u: 'punt', uu: 'punts', max: 100 },
    { id: 'regletes', nom: 'Regletes', e: '📏', d: 'regleta taronja', dd: 'regletes taronges', u: 'unitat', uu: 'unitats' },
    { id: 'abac', nom: 'Àbac', e: '🧮', d: 'bola de la D', dd: 'boles de la D', u: 'bola de la U', uu: 'boles de la U' },
    { id: 'diners', nom: 'Diners', e: '💶', d: 'bitllet de 10 €', dd: 'bitllets de 10 €', u: 'moneda d\'1 €', uu: 'monedes d\'1 €' }
  ];
  M.material = id => M.MATERIALS.find(m => m.id === id);
  M.drawMat = (id, n, o) => MAT[id](n, o);

  /* ---------- Recta numèrica ----------
     de 'a' a 'b', marques cada 'step'; 'labels' diu quines marques porten número (funció). Torna {el, mark(v), onTap} */
  M.recta = function (a, b, { step = 1, labels = v => v % 10 === 0 || v === a || v === b, tap = null, big = [] } = {}) {
    const count = (b - a) / step;
    const W = Math.max(340, count * 22 + 40), H = 92, x0 = 20, dx = (W - 40) / count;
    const X = v => x0 + (v - a) / step * dx;
    const g = [svg('line', { x1: x0 - 8, y1: 52, x2: W - x0 + 8, y2: 52, stroke: '#2b2d42', 'stroke-width': 3, 'stroke-linecap': 'round' })];
    const ticks = {};
    for (let v = a; v <= b; v += step) {
      const tall = v % 10 === 0 || big.includes(v);
      const t = svg('g', { class: 'tick' + (tall ? ' tall' : ''), 'data-v': v },
        svg('rect', { x: X(v) - dx / 2, y: 20, width: dx, height: 70, fill: 'transparent' }),
        svg('line', { x1: X(v), y1: tall ? 38 : 44, x2: X(v), y2: tall ? 66 : 60, stroke: '#2b2d42', 'stroke-width': tall ? 3 : 2 }),
        labels(v) ? svg('text', { x: X(v), y: 86, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#2b2d42' }, v) : null);
      ticks[v] = t; g.push(t);
    }
    const frog = svg('text', { class: 'frog', x: X(a), y: 30, 'text-anchor': 'middle', 'font-size': 24, 'aria-hidden': 'true' }, '🐸');
    frog.style.display = 'none';
    g.push(frog);
    // ocupa l'amplada disponible; si hi ha moltes marques, es pot lliscar de costat
    const s = svg('svg', { viewBox: `0 0 ${W} ${H + 4}`, class: 'recta-svg', style: `min-inline-size:${Math.round(count * 1.05)}rem` }, g);
    const el = h('div', { class: 'recta' + (tap ? ' tappable' : '') }, s);
    const api = { el, X,
      frogTo(v) { frog.style.display = ''; frog.setAttribute('x', X(v)); },
      mark(v, cls = 'sel') { const t = ticks[v]; if (t) t.classList.add(cls); },
      clear(cls = 'sel') { Object.values(ticks).forEach(t => t.classList.remove(cls)); },
      showLabel(v) { const t = ticks[v]; if (t && !t.querySelector('text')) t.append(svg('text', { x: X(v), y: 86, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#5b5bd6' }, v)); },
    };
    if (tap) s.addEventListener('click', e => { const t = e.target.closest('.tick'); if (t) tap(+t.dataset.v, api); });
    return api;
  };

  /* ---------- Taulell (100 caselles) ---------- */
  M.taulell = function (start = 1, { tap = null, hide = () => false } = {}) {
    const cells = {};
    const el = h('div', { class: 'taulell' + (tap ? ' tappable' : ''), role: 'grid' });
    for (let r = 0; r < 10; r++) {
      const row = h('div', { class: 'tr', role: 'row' });
      for (let c = 0; c < 10; c++) {
        const v = start + r * 10 + c;
        const cell = h(tap ? 'button' : 'span', { class: 'tc' + (v % 10 === 0 ? ' ten' : ''), role: 'gridcell', type: tap ? 'button' : null, 'data-v': v }, hide(v) ? '' : String(v));
        if (tap) cell.addEventListener('click', () => tap(v, cell));
        cells[v] = cell; row.append(cell);
      }
      el.append(row);
    }
    return { el, cells, mark(v, cls = 'sel') { if (cells[v]) cells[v].classList.add(cls); }, clear(cls = 'sel') { Object.values(cells).forEach(c => c.classList.remove(cls)); } };
  };
})(window.M);
