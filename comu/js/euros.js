/* Aprenem amb jocs 1r · monedes i bitllets d'euro, comuns a totes les webs.
   Els valors van en cèntims perquè els cèntims hi càpiguen quan facin falta:
   - monedes: 1, 2, 5, 10, 20 i 50 cèntims, 1 € i 2 €
   - bitllets: 5, 10, 20, 50, 100, 200 i 500 €
   Colors i mides proporcionals als de veritat (sèrie Europa dels bitllets). */
'use strict';
(function (M) {
  const { h, svg } = M;

  // v: valor en cèntims · mm: mida real (diàmetre de la moneda, amplada del bitllet)
  const LLISTA = [
    { v: 1, tipus: 'moneda', mm: 16.25, metall: 'coure' },
    { v: 2, tipus: 'moneda', mm: 18.75, metall: 'coure' },
    { v: 5, tipus: 'moneda', mm: 21.25, metall: 'coure' },
    { v: 10, tipus: 'moneda', mm: 19.75, metall: 'or' },
    { v: 20, tipus: 'moneda', mm: 22.25, metall: 'or' },
    { v: 50, tipus: 'moneda', mm: 24.25, metall: 'or' },
    { v: 100, tipus: 'moneda', mm: 23.25, metall: 'bi1' },
    { v: 200, tipus: 'moneda', mm: 25.75, metall: 'bi2' },
    { v: 500, tipus: 'bitllet', mm: 120, alt: 62, col: '#8f9a9c', fosc: '#5d6769' },
    { v: 1000, tipus: 'bitllet', mm: 127, alt: 67, col: '#e0605a', fosc: '#a3302c' },
    { v: 2000, tipus: 'bitllet', mm: 133, alt: 72, col: '#4f86c6', fosc: '#24518a' },
    { v: 5000, tipus: 'bitllet', mm: 140, alt: 77, col: '#f08a3c', fosc: '#ad5310' },
    { v: 10000, tipus: 'bitllet', mm: 147, alt: 77, col: '#4fae6a', fosc: '#21723a' },
    { v: 20000, tipus: 'bitllet', mm: 153, alt: 77, col: '#d9b13b', fosc: '#8f6d0c' },
    { v: 50000, tipus: 'bitllet', mm: 160, alt: 82, col: '#9a5fb8', fosc: '#5f2c7a' }
  ];
  const METALL = {
    coure: { fora: '#c46f3a', dins: '#c46f3a', vora: '#8a4520', text: '#5a2a10' },
    or: { fora: '#e2b84a', dins: '#e2b84a', vora: '#a8801e', text: '#5c4200' },
    bi1: { fora: '#e2b84a', dins: '#c9ccd6', vora: '#a8801e', text: '#3c4150' }, // 1 €: vora daurada, centre platejat
    bi2: { fora: '#c9ccd6', dins: '#e2b84a', vora: '#7d8293', text: '#5c4200' }  // 2 €: vora platejada, centre daurat
  };

  const E = M.EUROS = {
    LLISTA,
    get: v => LLISTA.find(x => x.v === v),
    // sense cèntims (per a 1r de moment): 1 €, 2 €, 5 €... 500 €
    SENSE_CENTIMS: LLISTA.filter(x => x.v >= 100).map(x => x.v),
    AMB_CENTIMS: LLISTA.map(x => x.v),
    esMoneda: v => v <= 200,
    // "1 €", "50 cèntims", "1 cèntim"
    nom(v) {
      if (v >= 100) return (v / 100) + ' €';
      return v + (v === 1 ? ' cèntim' : ' cèntims');
    },
    // nom llarg per a lectors de pantalla i textos: "moneda de 2 €", "bitllet de 20 €"
    nomComplet: v => (v <= 200 ? 'moneda de ' : 'bitllet de ') + E.nom(v),
    // quantitat en cèntims escrita: 1250 -> "12,50 €", 1200 -> "12 €"
    text(c) {
      const e = Math.floor(c / 100), r = c % 100;
      if (!r) return e + ' €';
      if (!e) return E.nom(r);
      return e + ',' + String(r).padStart(2, '0') + ' €';
    },
    /* Repartiment amb el mínim de peces (de més gran a més petit) entre els valors permesos */
    reparteix(c, valors = E.SENSE_CENTIMS) {
      const out = [];
      for (const v of [...valors].sort((a, b) => b - a)) while (c >= v) { out.push(v); c -= v; }
      return out;
    },
    /* Una manera qualsevol (no la mínima) de fer la quantitat: per variar els dibuixos */
    reparteixVariat(c, valors = E.SENSE_CENTIMS) {
      const out = [], vs = [...valors].sort((a, b) => b - a);
      while (c > 0) {
        const ok = vs.filter(v => v <= c);
        // sovint la més gran possible, de vegades una de més petita
        const v = Math.random() < 0.65 || ok.length === 1 ? ok[0] : ok[1 + Math.floor(Math.random() * Math.min(2, ok.length - 1))];
        out.push(v); c -= v;
        if (out.length > 12) { out.push(...E.reparteix(c, vs)); break; }
      }
      return out.sort((a, b) => b - a);
    },
    suma: arr => arr.reduce((s, v) => s + v, 0)
  };

  /* ---------- Dibuixos ---------- */
  const PX_MONEDA = 1.25, PX_BITLLET = 0.5; // px per mm (les monedes, més grans perquè es vegin)

  function moneda(v) {
    const d = E.get(v), m = METALL[d.metall], D = d.mm * PX_MONEDA, r = D / 2;
    const xifra = v >= 100 ? String(v / 100) : String(v);
    const unitat = v >= 100 ? '€' : 'c';
    const bi = d.metall === 'bi1' || d.metall === 'bi2';
    return svg('svg', { class: 'it euro moneda', viewBox: `0 0 ${D + 2} ${D + 2}`, width: D + 2, height: D + 2, 'aria-hidden': 'true', 'data-v': v },
      svg('circle', { cx: r + 1, cy: r + 1, r, fill: m.fora, stroke: m.vora, 'stroke-width': 1.2 }),
      bi ? svg('circle', { cx: r + 1, cy: r + 1, r: r * 0.68, fill: m.dins, stroke: 'rgba(0,0,0,.18)', 'stroke-width': .8 })
        : svg('circle', { cx: r + 1, cy: r + 1, r: r * 0.82, fill: 'none', stroke: 'rgba(255,255,255,.45)', 'stroke-width': .9 }),
      svg('text', { x: r + 1, y: r + 1 + D * 0.12, 'text-anchor': 'middle', 'font-size': D * 0.42, 'font-weight': 900, fill: m.text, 'font-family': 'Andika, sans-serif' }, xifra),
      svg('text', { x: r + 1, y: r + 1 + D * 0.34, 'text-anchor': 'middle', 'font-size': D * 0.2, 'font-weight': 800, fill: m.text, 'font-family': 'Andika, sans-serif' }, unitat));
  }

  function bitllet(v) {
    const d = E.get(v), W = d.mm * PX_BITLLET, H = d.alt * PX_BITLLET, xifra = String(v / 100);
    return svg('svg', { class: 'it euro bitllet', viewBox: `0 0 ${W + 2} ${H + 2}`, width: W + 2, height: H + 2, 'aria-hidden': 'true', 'data-v': v },
      svg('rect', { x: 1, y: 1, width: W, height: H, rx: 3, fill: d.col, stroke: d.fosc, 'stroke-width': 1 }),
      // franja clara on hi hauria la marca d'aigua
      svg('rect', { x: W * 0.06, y: 4, width: W * 0.2, height: H - 6, rx: 3, fill: 'rgba(255,255,255,.35)' }),
      // finestra/arc, a la dreta
      svg('path', { d: `M ${W * 0.71} ${H - 3} v ${-H * 0.34} a ${W * 0.1} ${W * 0.1} 0 0 1 ${W * 0.2} 0 v ${H * 0.34}`, fill: 'rgba(255,255,255,.22)', stroke: 'rgba(255,255,255,.5)', 'stroke-width': .8 }),
      svg('text', { x: W * 0.16 + 1, y: H * 0.36, 'text-anchor': 'middle', 'font-size': H * 0.2, 'font-weight': 900, fill: '#fff', 'font-family': 'Andika, sans-serif' }, '€'),
      svg('text', { x: W * 0.45, y: H * 0.67, 'text-anchor': 'middle', 'font-size': H * 0.42, 'font-weight': 900, fill: '#fff', stroke: d.fosc, 'stroke-width': .6, 'paint-order': 'stroke', 'font-family': 'Andika, sans-serif' }, xifra));
  }

  E.dibuix = v => (E.esMoneda(v) ? moneda(v) : bitllet(v));

  /* Un grup de diners ordenat: bitllets a dalt, monedes a sota. 'valors' és una llista de valors en cèntims. */
  E.grup = function (valors, { label, cls = '' } = {}) {
    const ord = [...valors].sort((a, b) => b - a);
    const b = ord.filter(v => !E.esMoneda(v)), m = ord.filter(v => E.esMoneda(v));
    return h('div', { class: 'mat mat-euros ' + cls, role: 'img', 'aria-label': label || 'Diners' },
      b.length ? h('div', { class: 'grp g-bitllets' }, b.map(E.dibuix)) : null,
      m.length ? h('div', { class: 'grp g-monedes' }, m.map(E.dibuix)) : null);
  };
})(window.M);
