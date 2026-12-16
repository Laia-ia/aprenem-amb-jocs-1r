/* Unitats de temps · mòdul per a la zona de pares (el carrega comu/js/pares.js quan cal) */
'use strict';
(function (M) {
  const { h } = M;
  const P = M.PARES;
  const ID = 'unitats-temps';
  const C = M.concepte(ID);
  const TIPUS = {
    quina: ['Quina agulla és', 'Amb un rellotge de paret: quina agulla és la curta? I la llarga?'],
    curta: ['On apunta la curta', 'Mirar plegats el rellotge de casa i dir només on és l’agulla curta.'],
    llarga: ['On apunta la llarga', 'Fer girar la llarga d’un rellotge de joguina: 12, 3, 6, 9.'],
    enpunt: ['És en punt?', 'Avisar-lo quan el rellotge de casa marca una hora en punt.'],
    llegeix: ['Llegir l’hora', 'Preguntar-li l’hora a les rutines: «quina hora és? toca sopar?».'],
    posa: ['Posar l’hora', 'Fer un rellotge de cartró amb un encaix i posar-hi l’hora que digueu.'],
    tria: ['Trobar el rellotge', 'Dibuixar tres rellotges i que trobi el que diu l’hora que demaneu.'],
    activitat: ['Hores i activitats', 'Fer una tira del dia: esmorzar, escola, dinar, sopar, amb el seu rellotge.'],
    onCurta: ['On va la curta', 'A «dos quarts de quatre» la curta és entre el 3 i el 4: diem l’hora que ve.'],
    quarts: ['Comptar quarts', 'Partir un rellotge de paper en 4 colors i comptar els trossos per on passa la llarga.'],
    diaDesp: ['Dia de després', 'Dir els dies de la setmana com una cançó, cada matí.'],
    diaAbans: ['Dia d’abans', 'Dir els dies al revés, del diumenge al dilluns.'],
    dema: ['Demà', 'Cada vespre: «demà quin dia serà? què farem?».'],
    ahir: ['Ahir', 'Cada matí: «ahir quin dia va ser? què vam fer?».'],
    escola: ['Escola o cap de setmana', 'Pintar al calendari de casa els dies d’escola i el cap de setmana.'],
    serieDies: ['Sèrie de dies', 'Amagar un dia d’una fila de cartolines i endevinar quin falta.'],
    mesDesp: ['Mes de després', 'Fer una roda dels mesos amb els aniversaris de la família.'],
    mesAbans: ['Mes d’abans', 'Recórrer la roda dels mesos enrere.'],
    serieMesos: ['Sèrie de mesos', 'Dir els mesos en ordre, com una cançó.'],
    quantsMesos: ['Quants mesos té un any', 'Comptar els fulls d’un calendari de paret.'],
    primerUltim: ['Primer i últim mes', 'Gener comença l’any (Cap d’Any) i desembre l’acaba (Nadal).'],
    estMes: ['Estació d’un mes', 'Mirar per la finestra: quin temps fa? quina estació és?'],
    estSigne: ['Reconèixer l’estació', 'Fer un mural de les estacions amb fulles, flors, neu i sol.'],
    estDesp: ['Ordre de les estacions', 'Tardor, hivern, primavera, estiu… i torna a començar.'],
    estMesos: ['Quantes estacions', 'Comptar-les amb els dits.'],
    calDia: ['Dia de la setmana d’una data', 'Al calendari de casa: «el 15, quin dia és?» (pujar per la columna).'],
    calSetmana: ['Una setmana després', 'Al calendari: la casella de sota és una setmana després.'],
    calQuants: ['Comptar dies al calendari', 'Comptar quants dissabtes té el mes.'],
    setDies: ['Quants dies té una setmana', 'Comptar els dies d’una setmana al calendari de casa.'],
    calToca: ['Trobar un dia al calendari', 'Marcar al calendari el primer dimarts, l’aniversari, les vacances…'],
    memoria: ['Memòria', ''],
    ordre: ['Posa en ordre', '']
  };

  const dades = p => p.conc[ID] || { nivells: {}, obert: 1, nums: {}, tipus: {} };
  function resum(p) {
    const d = dades(p);
    const fets = C.nivells.filter(n => (d.nivells[n.n] || {}).fet).length;
    const t = Object.values(d.tipus || {}); const ok = t.reduce((a, x) => a + x.ok, 0), ko = t.reduce((a, x) => a + x.ko, 0);
    return { pct: fets / C.nivells.length, linia: ' · ' + fets + ' de ' + C.nivells.length + ' nivells' + (ok + ko ? ' · ' + P.pct(ok, ko) + ' encerts' : '') };
  }
  function detall(p) {
    const d = dades(p);
    const wrap = h('div');
    const llista = nivs => h('ol', { class: 'lv-list', start: nivs[0].n }, nivs.map(n => {
      const x = d.nivells[n.n] || {};
      const obert = n.n === 1 || (d.obert || 1) >= n.n || !!(d.nivells[n.n - 1] || {}).fet;
      const st = !obert ? '🔒 tancat' : x.fet ? '✅ superat ' + '★'.repeat(x.best || 0) : x.rondes ? '✏️ en camí' : (d.vist || {})[n.n] ? '👀 explicació vista' : '🔓 obert';
      return h('li', null, h('b', null, n.e + ' ' + n.nom), h('span', { class: 'muted small' }, ' · ' + st + (x.rondes ? ' · ' + x.rondes + ' pràctiques' : '')));
    }));
    C.blocs.forEach(b => wrap.append(h('h4', null, b.e + ' ' + b.nom), llista(C.nivells.slice(b.de - 1, b.fins))));
    const tip = Object.entries(d.tipus || {}).filter(([k]) => TIPUS[k] && TIPUS[k][1]).map(([k, v]) => ({ k, ...v, r: v.ok / Math.max(1, v.ok + v.ko) })).sort((a, b) => a.r - b.r);
    if (tip.length) {
      wrap.append(h('h4', null, 'Per tipus d’exercici'), h('ul', { class: 'tip-list' }, tip.map(t => h('li', null,
        h('span', null, h('b', null, TIPUS[t.k][0]), h('small', { class: 'muted' }, ' · ' + P.pct(t.ok, t.ko) + ' (' + (t.ok + t.ko) + ')')),
        t.r < 0.7 ? h('small', { class: 'idea' }, '💡 A casa: ' + TIPUS[t.k][1]) : null))));
    } else wrap.append(h('p', { class: 'muted' }, 'Encara no hi ha cap pràctica feta.'));
    const ss = p.sessions.filter(s => s.conc === ID).slice(-6).reverse();
    if (ss.length) wrap.append(h('h4', null, 'Darreres activitats'), h('ul', { class: 'sess-list' }, ss.map(s => h('li', null,
      new Date(s.d).toLocaleDateString('ca', { day: 'numeric', month: 'short' }) + ' · ' + (s.mode === 'memoria' ? 'Memòria' : s.mode === 'ordre' ? 'Posa en ordre' : 'Pràctica') + ' · ' + C.nivells[(s.nivell || 1) - 1].nom + ' · ' + '★'.repeat(s.stars || 0)))));
    wrap.append(h('p', { class: 'muted small' }, 'L’hora es diu sempre amb el sistema de quarts («un quart de quatre», «dos quarts de quatre»), i cada quart té sempre el mateix color.'));
    return wrap;
  }

  M.registraPares({
    id: ID, resum, detall,
    accions: p => [{ label: 'Obre tots els nivells de les unitats de temps', run: async () => { const d = M.conc(ID, p); d.obert = C.nivells.length; M.toast('Nivells oberts'); } }]
  });
})(window.M);
