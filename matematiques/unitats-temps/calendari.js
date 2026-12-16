/* Unitats de temps · peça del calendari: dies de la setmana, mesos, estacions i full d'un mes.
   Només necessita M.h i M.svg. Els dies de la setmana comencen en dilluns (com als calendaris d'aquí). */
'use strict';
(function (M) {
  const { h } = M;
  const CAL = M.CAL = {};

  CAL.DIES = ['dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte', 'diumenge'];
  CAL.DIES_CURT = ['dl', 'dt', 'dc', 'dj', 'dv', 'ds', 'dg'];
  CAL.MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
  /* Estacions: colors fixos. Comencen cap al dia 21 (23 de setembre per a la tardor). */
  CAL.ESTACIONS = [
    { id: 'hivern', nom: 'hivern', e: '❄️', color: '#3d8fe0', inici: [11, 21], mesos: [0, 1], signes: ['⛄ Fa molt de fred i pot nevar.', '🧣 Portem bufanda, guants i abric.', '🌳 Molts arbres no tenen fulles.', '🌙 Es fa fosc molt aviat.'] },
    { id: 'primavera', nom: 'primavera', e: '🌸', color: '#2fa05a', inici: [2, 21], mesos: [3, 4], signes: ['🌷 Surten les flors.', '🐝 Hi ha abelles i papallones.', '🌦️ Plou de tant en tant.', '🌱 Els arbres tornen a tenir fulles.'] },
    { id: 'estiu', nom: 'estiu', e: '☀️', color: '#e0a000', inici: [5, 21], mesos: [6, 7], signes: ['🏖️ Anem a la platja o a la piscina.', '🩳 Portem roba fresca i gorra.', '🍉 Mengem síndria i gelats.', '🏫 No hi ha escola: són les vacances.'] },
    { id: 'tardor', nom: 'tardor', e: '🍂', color: '#d4622a', inici: [8, 23], mesos: [9, 10], signes: ['🍂 Cauen les fulles dels arbres.', '🌰 Mengem castanyes i moniatos.', '🍄 Al bosc surten bolets.', '🏫 Comença l\'escola.'] }
  ];
  CAL.ORDRE_EST = ['tardor', 'hivern', 'primavera', 'estiu'].map(id => CAL.ESTACIONS.find(e => e.id === id)); // ordre del curs escolar
  CAL.estacio = id => CAL.ESTACIONS.find(e => e.id === id);
  /* Estació d'una data (mes 0–11, dia 1–31) */
  CAL.estacioDe = (mes, dia) => {
    for (const e of [...CAL.ESTACIONS].sort((a, b) => (b.inici[0] * 40 + b.inici[1]) - (a.inici[0] * 40 + a.inici[1])))
      if (mes * 40 + dia >= e.inici[0] * 40 + e.inici[1]) return e;
    return CAL.estacio('hivern');
  };
  /* Mes "principal" d'una estació (els mesos que no comparteix amb cap altra) */
  CAL.estacioDelMes = m => CAL.ESTACIONS.find(e => e.mesos.includes(m)) || null;
  CAL.colorMes = m => CAL.estacioDe(m, 10).color;

  CAL.diaSetmana = d => (d.getDay() + 6) % 7; // 0 = dilluns
  CAL.diesDelMes = (any, mes) => new Date(any, mes + 1, 0).getDate();
  CAL.esCapDeSetmana = i => i >= 5;
  CAL.majuscula = s => s.charAt(0).toUpperCase() + s.slice(1);
  CAL.del = m => (/^[aeiouàèéíòóú]/.test(CAL.MESOS[m]) ? "d'" : 'de ') + CAL.MESOS[m]; // d'abril, de maig

  /* Fitxa d'un dia de la setmana (color per dies d'escola / cap de setmana) */
  CAL.fitxaDia = (i, { cls = '', marca = false } = {}) => h('span', { class: 'fitxa-dia txt' + (CAL.esCapDeSetmana(i) ? ' cap' : '') + (marca ? ' marca' : '') + (cls ? ' ' + cls : '') }, CAL.DIES[i]);
  CAL.fitxaMes = (m, { cls = '' } = {}) => h('span', { class: 'fitxa-mes txt ' + cls, style: { '--c': CAL.colorMes(m) } }, CAL.MESOS[m]);
  CAL.fitxaEst = (e, { cls = '' } = {}) => h('span', { class: 'fitxa-est txt ' + cls, style: { '--c': e.color } }, h('span', { 'aria-hidden': 'true' }, e.e), ' ', e.nom);

  /* Roda dels 12 mesos pintada per estacions. opcions: marca (mes), amaga (mes que es veu com «?») */
  CAL.roda = function ({ marca = null, amaga = null, petita = false } = {}) {
    const S = M.svg, R0 = 50, R1 = 150, RT = 112;
    const svg = S('svg', { class: 'roda' + (petita ? ' roda-petita' : ''), viewBox: '-155 -155 310 310', role: 'img', 'aria-label': 'Roda dels mesos de l\'any' + (marca != null ? ': ' + CAL.MESOS[marca] : '') });
    const p = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
    for (let m = 0; m < 12; m++) {
      const a0 = (m * 30 - 105) * Math.PI / 180, a1 = (m * 30 - 75) * Math.PI / 180;
      svg.append(S('path', { class: 'roda-sector' + (m === marca ? ' marca' : ''), d: `M${p(R0, a0)} L${p(R1, a0)} A${R1} ${R1} 0 0 1 ${p(R1, a1)} L${p(R0, a1)} A${R0} ${R0} 0 0 0 ${p(R0, a0)} Z`, fill: CAL.colorMes(m), opacity: m === marca ? 0.95 : 0.3, stroke: '#fff', 'stroke-width': 3 }));
    }
    // etiquetes horitzontals amb la lletra de l'infant (HTML dins de l'SVG)
    for (let m = 0; m < 12; m++) {
      const a = (m * 30 - 90) * Math.PI / 180, x = RT * Math.cos(a), y = RT * Math.sin(a);
      svg.append(S('foreignObject', { x: x - 40, y: y - 14, width: 80, height: 28 },
        h('div', { class: 'roda-etq txt' + (m === marca ? ' marca' : ''), xmlns: 'http://www.w3.org/1999/xhtml' }, m === amaga ? '?' : CAL.MESOS[m])));
    }
    CAL.ORDRE_EST.forEach(e => {
      const m = e.mesos[0] + 0.5, a = (m * 30 - 90) * Math.PI / 180;
      svg.append(S('text', { x: 30 * Math.cos(a), y: 30 * Math.sin(a) + 7, 'text-anchor': 'middle', 'font-size': 20 }, e.e));
    });
    return svg;
  };

  /* Full d'un mes. opcions: marca: [dies], avui (dia), tap(dia) → els dies són botons, columna (0–6) per ressaltar */
  CAL.full = function (any, mes, { marca = [], avui = null, tap = null, columna = null, titol = true } = {}) {
    const n = CAL.diesDelMes(any, mes), primer = CAL.diaSetmana(new Date(any, mes, 1));
    const graella = h('div', { class: 'full-graella', role: 'grid', 'aria-label': 'Calendari ' + CAL.del(mes) + ' ' + any });
    CAL.DIES_CURT.forEach((d, i) => graella.append(h('span', { class: 'txt full-cap' + (CAL.esCapDeSetmana(i) ? ' cap' : '') + (i === columna ? ' col' : ''), role: 'columnheader', title: CAL.DIES[i] }, d)));
    for (let i = 0; i < primer; i++) graella.append(h('span', { class: 'full-buit', 'aria-hidden': 'true' }));
    const cel = {};
    for (let d = 1; d <= n; d++) {
      const ds = (primer + d - 1) % 7;
      const cls = 'full-dia' + (CAL.esCapDeSetmana(ds) ? ' cap' : '') + (marca.includes(d) ? ' marca' : '') + (d === avui ? ' avui' : '') + (ds === columna ? ' col' : '');
      const el = tap ? h('button', { class: cls, type: 'button', 'aria-label': d + ' ' + CAL.del(mes) + ', ' + CAL.DIES[ds], onclick: () => tap(d, el) }, String(d))
        : h('span', { class: cls, role: 'gridcell', 'aria-label': d + ', ' + CAL.DIES[ds] }, String(d));
      cel[d] = el;
      graella.append(el);
    }
    const wrap = h('div', { class: 'full' }, titol ? h('div', { class: 'full-tit txt', style: { '--c': CAL.colorMes(mes) } }, CAL.majuscula(CAL.MESOS[mes]) + ' ' + any) : null, graella);
    wrap.cel = cel;
    wrap.marca = (dies, cls = 'marca') => { M.$$('.' + cls, graella).forEach(e => e.classList.remove(cls)); dies.forEach(d => cel[d] && cel[d].classList.add(cls)); };
    wrap.columna = c => { M.$$('.col', graella).forEach(e => e.classList.remove('col')); M.$$('.full-cap, .full-dia', graella).forEach(e => { const i = e.classList.contains('full-cap') ? CAL.DIES_CURT.indexOf(e.textContent) : (primer + (+e.textContent) - 1) % 7; if (i === c) e.classList.add('col'); }); };
    wrap.fila = d => { const fila = Math.floor((primer + d - 1) / 7); M.$$('.fila', graella).forEach(e => e.classList.remove('fila')); for (let x = 1; x <= n; x++) if (Math.floor((primer + x - 1) / 7) === fila) cel[x].classList.add('fila'); };
    wrap.diaSetmana = d => (primer + d - 1) % 7;
    wrap.dies = n;
    return wrap;
  };
})(window.M);
