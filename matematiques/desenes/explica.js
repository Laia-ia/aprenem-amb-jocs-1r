/* Les desenes · "Entén-ho": peces interactives per explicar cada nivell de maneres diferents */
'use strict';
(function (M) {
  const { h } = M;
  const E = M.EXPLICA = {};

  /* Número gran amb les xifres pintades: centenes (blau), desenes (taronja), unitats (verd) */
  M.bigNum = function (n, { cls = '' } = {}) {
    const s = String(n);
    const colors = s.length === 3 ? ['c', 'd', 'u'] : s.length === 2 ? ['d', 'u'] : ['u'];
    return h('span', { class: 'bignum ' + cls, 'aria-label': String(n) }, [...s].map((ch, i) => h('span', { class: 'dg dg-' + colors[i] }, ch)));
  };
  /* "3 desenes i 4 unitats" amb els colors */
  M.duText = function (n) {
    const { c, d, u } = M.parts(n);
    const bits = [];
    if (c) bits.push(h('span', { class: 'tag tag-c' }, c + ' ' + (c === 1 ? 'centena' : 'centenes')));
    if (d || c) bits.push(h('span', { class: 'tag tag-d' }, d + ' ' + (d === 1 ? 'desena' : 'desenes')));
    bits.push(h('span', { class: 'tag tag-u' }, u + ' ' + (u === 1 ? 'unitat' : 'unitats')));
    const out = [];
    bits.forEach((b, i) => { if (i) out.push(i === bits.length - 1 ? ' i ' : ', '); out.push(b); });
    return h('span', { class: 'dutext txt' }, out);
  };

  /* Pestanyes de materials (una manera de veure-ho a cada pestanya) */
  M.matTabs = function (list, cur, onPick) {
    const wrap = h('div', { class: 'mat-tabs', role: 'tablist', 'aria-label': 'Material' });
    const paint = () => wrap.replaceChildren(...list.map(id => {
      const m = M.material(id);
      return h('button', { class: 'mat-tab', role: 'tab', type: 'button', 'aria-selected': String(id === cur), onclick: () => { cur = id; paint(); onPick(id); } },
        h('span', { 'aria-hidden': 'true' }, m.e), h('small', { class: 'txt' }, m.nom));
    }));
    paint();
    return wrap;
  };

  /* ---------- Explorador: canvia el número i mira'l amb diferents materials ---------- */
  E.explorer = function ({ min = 0, max = 99, start = 10, steps = [1], mats, text, fixed = false }) {
    let n = start, mat = mats[0];
    const stage = h('div', { class: 'stage' });
    const numRow = h('div', { class: 'num-row' });
    const btns = h('div', { class: 'ex-btns' });
    const wrap = h('div', { class: 'explorer' }, text ? h('p', { class: 'ex-say txt' }, text) : null,
      mats.length > 1 ? M.matTabs(mats, mat, id => { mat = id; paint(); }) : null, stage, numRow, fixed ? null : btns);
    function paint(flash) {
      const m = M.material(mat);
      const v = (m.max && n > m.max) ? null : M.drawMat(mat, n, { label: n + ' amb ' + m.nom });
      stage.replaceChildren(n === 0 ? h('p', { class: 'muted txt' }, 'Encara no hi ha res.') : v || h('p', { class: 'muted txt' }, 'Amb aquest material no hi cap. Prova un altre!'));
      if (flash && v) { const g = v.querySelector(flash); if (g && g.lastElementChild) M.bounce(g.lastElementChild); }
      numRow.replaceChildren(M.bigNum(n), h('div', { class: 'nr-txt' }, M.duText(n), h('span', { class: 'nom txt' }, M.nom(n))));
      M.$$('button', btns).forEach(b => { const s = +b.dataset.s; b.disabled = n + s < min || n + s > max; });
    }
    const all = [];
    steps.slice().sort((a, b) => b - a).forEach(s => all.push(-s, s)); // a cada fila: treure i afegir
    all.forEach(s => btns.append(h('button', { class: 'btn ' + (s > 0 ? 'btn-primary' : 'btn-ghost') + ' ex-btn', type: 'button', 'data-s': s,
      'aria-label': (s > 0 ? 'Afegeix ' : 'Treu ') + (Math.abs(s) === 10 ? 'una desena' : Math.abs(s) === 100 ? 'una centena' : 'una unitat'),
      onclick: () => {
        const before = M.parts(n); n += s; const after = M.parts(n);
        paint(after.c > before.c ? '.g-c' : after.d > before.d ? '.g-d' : s > 0 ? '.g-u' : null);
        if (s === 1 && n % 10 === 0) { M.toast(n % 100 === 0 && n ? '10 desenes: fem un paquet gran! 💯' : '10 unitats: fem un paquet! 📦'); }
      } }, (s > 0 ? '+ ' : '− ') + (Math.abs(s) === 10 ? 'desena' : Math.abs(s) === 100 ? 'centena' : 'unitat'))));
    paint();
    return wrap;
  };

  /* ---------- Omple el marc de 10 ---------- */
  E.omple = function () {
    let k = 0;
    const box = h('div', { class: 'stage' });
    const msg = h('p', { class: 'ex-say txt', 'aria-live': 'polite' }, 'Toca les caselles per omplir el marc.');
    const grid = h('div', { class: 'frame-tap', role: 'group', 'aria-label': 'Marc de 10' });
    for (let i = 0; i < 10; i++) grid.append(h('button', { class: 'ft-cell', type: 'button', 'aria-label': 'Casella ' + (i + 1), onclick: e => {
      const b = e.currentTarget; if (b.classList.contains('on')) return;
      b.classList.add('on'); k++;
      if (k === 10) { grid.classList.add('full'); msg.replaceChildren('Ple! 10 punts fan ', h('span', { class: 'tag tag-d' }, '1 desena')); M.confetti(25); }
      else msg.textContent = k + ' ' + (k === 1 ? 'punt' : 'punts') + '. Encara hi caben ' + (10 - k) + '.';
    } }));
    box.append(grid);
    const again = h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => { k = 0; grid.classList.remove('full'); M.$$('.ft-cell', grid).forEach(b => b.classList.remove('on')); msg.textContent = 'Toca les caselles per omplir el marc.'; } }, '↺ Torna-hi');
    return h('div', null, msg, box, h('div', { class: 'row-btns' }, again));
  };

  /* ---------- Fes paquets de 10 amb palets ---------- */
  E.fesPaquet = function ({ d = 0, u = 10, text = 'Quan tens 10 palets solts, en pots fer un paquet.' } = {}) {
    let D = d, Uu = u;
    const stage = h('div', { class: 'stage' });
    const row = h('div', { class: 'num-row' });
    const btn = h('button', { class: 'btn btn-primary', type: 'button', onclick: tie }, '📦 Fes un paquet');
    function paint() {
      stage.replaceChildren(M.MAT.paletsSolts(D, Uu));
      row.replaceChildren(h('div', { class: 'nr-txt' }, h('span', { class: 'dutext txt' }, h('span', { class: 'tag tag-d' }, D + ' ' + (D === 1 ? 'paquet' : 'paquets')), ' i ', h('span', { class: 'tag tag-u' }, Uu + ' ' + (Uu === 1 ? 'palet sol' : 'palets solts')))));
      btn.disabled = Uu < 10;
    }
    function tie() {
      if (Uu < 10) return;
      Uu -= 10; D++; paint();
      const g = stage.querySelector('.g-d'); if (g) M.bounce(g.lastElementChild);
      if (Uu < 10) setTimeout(() => row.append(h('p', { class: 'ex-say txt' }, 'Ara són ', M.bigNum(D * 10 + Uu), ': ', M.duText(D * 10 + Uu))), 300);
    }
    paint();
    const again = h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => { D = d; Uu = u; paint(); } }, '↺ Torna-hi');
    return h('div', null, h('p', { class: 'ex-say txt' }, text), stage, row, h('div', { class: 'row-btns' }, btn, again));
  };

  /* ---------- Del 99 al 100: la cadena de paquets ---------- */
  E.centena = function () {
    let n = 90;
    const stage = h('div', { class: 'stage' });
    const row = h('div', { class: 'num-row' });
    const msg = h('p', { class: 'ex-say txt', 'aria-live': 'polite' }, 'Afegeix palets d\'un en un. Què passa quan arribes a 100?');
    const add = h('button', { class: 'btn btn-primary', type: 'button', onclick: () => {
      if (n >= 100) return;
      n++;
      if (n === 100) {
        stage.replaceChildren(M.drawMat('palets', 99), h('span', { class: 'plus1' }, '+'), M.MAT.palet());
        msg.textContent = '10 palets solts… fan un paquet!';
        setTimeout(() => { stage.replaceChildren(M.drawMat('palets', 90), M.MAT.paquet()); msg.textContent = 'I ara tenim 10 paquets…'; }, 1300);
        setTimeout(() => { stage.replaceChildren(M.drawMat('palets', 100)); msg.replaceChildren('…que fan un paquet gran: ', h('span', { class: 'tag tag-c' }, '1 centena'), '!'); M.confetti(40); paintRow(); add.disabled = true; }, 2800);
        return;
      }
      paint();
    } }, '+ palet');
    function paintRow() { row.replaceChildren(M.bigNum(n), h('div', { class: 'nr-txt' }, M.duText(n), h('span', { class: 'nom txt' }, M.nom(n)))); }
    function paint() { stage.replaceChildren(M.drawMat('palets', n)); paintRow(); }
    paint();
    const again = h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => { n = 90; add.disabled = false; msg.textContent = 'Afegeix palets d\'un en un. Què passa quan arribes a 100?'; paint(); } }, '↺ Torna-hi');
    return h('div', null, msg, stage, row, h('div', { class: 'row-btns' }, add, again));
  };

  /* ---------- La granota a la recta ---------- */
  E.recta = function ({ a = 0, b = 20, step = 1, text = 'Toca un número de la recta i la granota hi saltarà.', mat = 'palets' } = {}) {
    const info = h('div', { class: 'num-row' });
    const r = M.recta(a, b, { step, labels: v => v % 10 === 0, tap: (v, api) => {
      api.clear(); api.mark(v); api.frogTo(v); api.showLabel(v);
      info.replaceChildren(M.bigNum(v), h('div', { class: 'nr-txt' }, M.duText(v), M.drawMat(mat, v, { small: true })));
    } });
    return h('div', null, h('p', { class: 'ex-say txt' }, text), r.el, info);
  };

  /* ---------- Taulell del 100 ---------- */
  E.taulell = function ({ start = 1, text = 'Toca un número. Mira què passa quan baixes una fila.', highlightTens = false } = {}) {
    const info = h('div', { class: 'num-row' });
    const t = M.taulell(start, { tap: v => {
      t.clear(); t.clear('col'); t.mark(v);
      if (v + 10 < start + 100) t.mark(v + 10, 'col');
      info.replaceChildren(M.bigNum(v), h('div', { class: 'nr-txt' }, M.duText(v), v + 10 < start + 100 ? h('small', { class: 'muted txt' }, 'A sota: una desena més ⬇') : null));
    } });
    if (highlightTens) for (let v = start; v < start + 100; v++) if (v % 10 === 0) t.mark(v, 'tenhl');
    return h('div', null, h('p', { class: 'ex-say txt' }, text), t.el, info);
  };

  /* ---------- Contingut de cada nivell ---------- */
  const TOTS = ['palets', 'multibase', 'marcs', 'regletes', 'abac', 'diners'];
  const SENSE_MARCS = ['palets', 'multibase', 'regletes', 'abac', 'diners'];
  /* Equivalències amb euros: "1 bitllet de 5 € val com 5 monedes d'1 €" (dibuixos de comu/js/euros.js) */
  E.euros = function (parells, text) {
    const EU = M.EUROS;
    let k = 0;
    const area = h('div');
    const say = h('p', { class: 'ex-say txt' }, text);
    function paint() {
      const [gran, petit] = parells[k];
      const quants = gran / petit;
      area.replaceChildren(
        h('div', { class: 'equival' },
          EU.grup([gran * 100], { label: EU.nomComplet(gran * 100) }),
          h('b', { class: 'equival-eq', 'aria-hidden': 'true' }, '='),
          EU.grup(Array(quants).fill(petit * 100), { label: quants + ' ' + (EU.esMoneda(petit * 100) ? 'monedes' : 'bitllets') + ' de ' + EU.nom(petit * 100) })),
        h('p', { class: 'ex-say txt center' }, '1 ' + EU.nomComplet(gran * 100) + ' val com ' + quants + ' ' + (EU.esMoneda(petit * 100) ? 'monedes' : 'bitllets') + ' de ' + EU.nom(petit * 100) + '.'),
        h('div', { class: 'row-btns' }, parells.map(([g, pt], i) => h('button', { class: 'btn btn-sm ' + (i === k ? 'btn-primary' : 'btn-soft'), type: 'button', 'aria-pressed': String(i === k), onclick: () => { k = i; paint(); } }, EU.nom(g * 100) + ' → ' + EU.nom(pt * 100)))));
    }
    paint();
    return h('div', null, say, area);
  };

  E.nivells = {
    1: [
      { t: 'Omple el marc', b: () => E.omple() },
      { t: 'Compta fins a 10', b: () => E.explorer({ min: 0, max: 10, start: 0, steps: [1], mats: ['palets', 'marcs', 'multibase', 'regletes', 'diners'], text: 'Afegeix d\'un en un fins a 10.' }) },
      { t: 'Fem un paquet', b: () => E.fesPaquet({ d: 0, u: 10, text: '10 palets solts. Lliga\'ls i fes un paquet: 1 desena!' }) },
      { t: 'Maneres de veure el 10', b: () => E.explorer({ start: 10, mats: TOTS, fixed: true, text: 'El 10 és 1 desena. Mira\'l de moltes maneres.' }) },
      { t: 'Monedes i bitllets', b: () => E.euros([[2, 1], [5, 1], [10, 1], [10, 5]], 'Hi ha monedes d\'1 € i de 2 €, i bitllets de 5 €, 10 €, 20 €... Mira què valen.') }
    ],
    2: [
      { t: 'Deu i…', b: () => E.explorer({ min: 10, max: 20, start: 10, steps: [1], mats: TOTS, text: 'Tenim 1 desena. Afegeix unitats: deu i u, deu i dos…' }) },
      { t: 'La granota', b: () => E.recta({ a: 0, b: 20, text: 'Toca un número del 0 al 20.' }) },
      { t: 'El 20', b: () => E.fesPaquet({ d: 1, u: 10, text: '1 paquet i 10 palets solts. Fes un altre paquet!' }) }
    ],
    3: [
      { t: 'De 10 en 10', b: () => E.explorer({ min: 0, max: 90, start: 10, steps: [10], mats: TOTS, text: 'Afegeix paquets: deu, vint, trenta…' }) },
      { t: 'Salts de desena', b: () => E.recta({ a: 0, b: 100, step: 10, text: 'La granota salta de 10 en 10.' }) },
      { t: 'La columna del 0', b: () => E.taulell({ start: 1, highlightTens: true, text: 'Totes les desenes senceres acaben en 0. Toca\'n una.' }) },
      { t: 'Bitllets de desenes', b: () => E.euros([[20, 10], [50, 10], [100, 10]], 'Els bitllets de 20 €, 50 € i 100 € són desenes senceres.') }
    ],
    4: [
      { t: 'Desenes i unitats', b: () => E.explorer({ min: 0, max: 50, start: 23, steps: [1, 10], mats: TOTS, text: 'Canvia les desenes i les unitats.' }) },
      { t: 'Massa palets solts', b: () => E.fesPaquet({ d: 2, u: 13, text: '2 paquets i 13 palets solts. Quants paquets pots fer?' }) },
      { t: '34 no és 43', b: () => h('div', null, h('p', { class: 'ex-say txt' }, 'Les mateixes xifres, però no el mateix número!'),
        h('div', { class: 'compare' }, [34, 43].map(v => h('div', { class: 'cmp-col' }, M.bigNum(v), M.drawMat('palets', v, { small: true }), M.duText(v))))) }
    ],
    5: [
      { t: 'Fins al 99', b: () => E.explorer({ min: 0, max: 99, start: 57, steps: [1, 10], mats: TOTS, text: 'Fes el número que vulguis fins al 99.' }) },
      { t: 'Una fila més avall', b: () => E.taulell({ start: 1, text: 'Toca un número. A sota hi ha una desena més.' }) },
      { t: 'Fes paquets', b: () => E.fesPaquet({ d: 4, u: 15, text: '4 paquets i 15 palets solts. Endreça\'ls!' }) }
    ],
    6: [
      { t: 'Del 99 al 100', b: () => E.centena() },
      { t: 'Al voltant del 100', b: () => E.explorer({ min: 80, max: 120, start: 98, steps: [1, 10], mats: SENSE_MARCS, text: 'Passa pel 100 endavant i enrere.' }) },
      { t: 'Maneres de veure el 100', b: () => E.explorer({ start: 100, mats: TOTS, fixed: true, text: '100 = 10 desenes = 1 centena.' }) }
    ],
    7: [
      { t: 'Centena, desenes i unitats', b: () => E.explorer({ min: 100, max: 199, start: 124, steps: [1, 10], mats: SENSE_MARCS, text: '1 centena, unes quantes desenes i unitats.' }) },
      { t: 'Recta del 100 al 200', b: () => E.recta({ a: 100, b: 200, step: 10, text: 'Salta de 10 en 10 del 100 al 200.' }) },
      { t: 'Taulell del 101 al 200', b: () => E.taulell({ start: 101, text: 'És com el taulell del 100, però amb un 1 davant.' }) }
    ]
  };

  E.adult = {
    1: "L'objectiu és entendre que 10 unitats es poden agrupar en 1 desena. Feu que compti en veu alta i que noti el moment en què «fem un paquet». A casa va molt bé fer paquets de 10 amb cigrons, taps, pinces o escuradents.",
    2: "Del 11 al 19 els noms no diuen «deu i…» (onze, dotze, tretze…), i per això costa veure que són 1 desena i unes quantes unitats. Ajudeu-lo a dir «deu i tres: tretze». El 20 són 2 desenes justes.",
    3: "Comptem de 10 en 10 amb paquets: vint són 2 desenes, trenta són 3 desenes… El número acaba en 0 perquè no queda cap unitat solta.",
    4: "Barregem desenes i unitats fins al 50. La xifra de l'esquerra diu les desenes i la de la dreta les unitats: 34 i 43 no són el mateix. «Fer paquets» amb unitats que sobren prepara les sumes portant-ne.",
    5: "Consolidem fins al 99. Al taulell del 100, baixar una fila és una desena més. Si es fa un embolic, que torni als palets: cada paquet és una desena.",
    6: "Quan tenim 10 desenes fem un paquet gran: 1 centena. El salt del 99 al 100 és la clau: 10 unitats fan una desena i 10 desenes fan una centena.",
    7: "Números de tres xifres fins al 199 (el currículum de 1r i 2n arriba fins aquí): 1 centena, unes quantes desenes i unitats. El taulell del 101 al 200 té el mateix patró que el del 100."
  };
})(window.M);
