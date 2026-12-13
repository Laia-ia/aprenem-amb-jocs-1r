/* Les desenes · mòdul per a la zona de pares (el carrega comu/js/pares.js quan cal) */
'use strict';
(function (M) {
  const { h } = M;
  const P = M.PARES;
  const C = M.concepte('desenes');
  const TIPUS = {
    quants: ['Quants n’hi ha?', 'Comptar primer els paquets de 10 en 10 i després els solts.'],
    falten: ['Quants falten per a 10', 'Jugar a «amics del 10» amb els dits: 7 i quants fan 10?'],
    du: ['Desenes i unitats', 'Fer paquets de 10 amb objectes i dir «3 paquets i 4 solts».'],
    construeix: ['Construir un número', 'Escriure un número i fer-lo amb paquets i solts.'],
    paquet: ['Fer paquets de 10', 'Agafar un grapat d’objectes i lligar-los de 10 en 10.'],
    recta: ['Situar a la recta', 'Fer una recta al terra amb cinta i saltar fins a un número.'],
    veins: ['Anterior i posterior', 'Jugar a «quin ve després?» de camí a l’escola.'],
    desena: ['Una desena més o menys', 'Al taulell del 100: baixar o pujar una fila.'],
    compara: ['Més gran o més petit', 'Mirar primer les desenes: qui té més paquets?'],
    serie: ['Sèries', 'Comptar de 10 en 10 i d’1 en 1 començant per qualsevol número.'],
    descompon: ['Descompondre', '34 = 30 + 4: separar paquets i solts.'],
    trenca: ['Massa unitats soltes', 'Amb 13 solts es pot fer un paquet més.'],
    nom: ['Llegir el nom', 'Llegir números escrits amb lletres (trenta-dos).'],
    memoria: ['Memòria', '']
  };

  function dades(p) { return p.conc.desenes || { nivells: {}, obert: 1, nums: {}, tipus: {} }; }
  function resum(p) {
    const d = dades(p);
    const fets = C.nivells.filter(n => (d.nivells[n.n] || {}).fet).length;
    const t = Object.values(d.tipus || {}); const ok = t.reduce((a, x) => a + x.ok, 0), ko = t.reduce((a, x) => a + x.ko, 0);
    return { pct: fets / C.nivells.length, linia: ' · ' + fets + ' de ' + C.nivells.length + ' nivells' + (ok + ko ? ' · ' + P.pct(ok, ko) + ' encerts' : '') };
  }

  function detall(p) {
    const d = dades(p);
    const wrap = h('div');
    // nivells
    wrap.append(h('h4', null, 'Nivells'), h('ol', { class: 'lv-list' }, C.nivells.map(n => {
      const x = d.nivells[n.n] || {};
      const st = n.n > (d.obert || 1) ? '🔒 tancat' : x.fet ? '✅ superat ' + '★'.repeat(x.best || 0) : x.rondes ? '✏️ en camí' : (d.vist || {})[n.n] ? '👀 explicació vista' : '🔓 obert';
      return h('li', null, h('b', null, n.e + ' ' + n.nom), h('span', { class: 'muted small' }, ' · ' + st + (x.rondes ? ' · ' + x.rondes + ' pràctiques' : '')));
    })));
    // mapa de números
    const map = h('div', { class: 'nummap', role: 'img', 'aria-label': 'Mapa dels números del 0 al 199' });
    for (let v = 0; v < 200; v++) {
      const f = d.nums[v];
      const cls = !f ? '' : f.ko > f.ok ? 'low' : f.ok >= 2 && f.ko === 0 ? 'good' : 'mid';
      map.append(h('i', { class: cls, title: v + (f ? ': ' + f.ok + ' bé, ' + f.ko + ' malament' : '') }));
    }
    wrap.append(h('h4', null, 'Números del 0 al 199'), map,
      h('p', { class: 'legend small' }, h('i', { class: 'good' }), ' ben sabut ', h('i', { class: 'mid' }), ' en camí ', h('i', { class: 'low' }), ' costa ', h('i'), ' encara no ha sortit'));
    // tipus d'exercici
    const tip = Object.entries(d.tipus || {}).filter(([k]) => TIPUS[k]).map(([k, v]) => ({ k, ...v, r: v.ok / Math.max(1, v.ok + v.ko) })).sort((a, b) => a.r - b.r);
    if (tip.length) {
      wrap.append(h('h4', null, 'Per tipus d’exercici'), h('ul', { class: 'tip-list' }, tip.map(t => h('li', null,
        h('span', null, h('b', null, TIPUS[t.k][0]), h('small', { class: 'muted' }, ' · ' + P.pct(t.ok, t.ko) + ' (' + (t.ok + t.ko) + ')')),
        t.r < 0.7 && TIPUS[t.k][1] ? h('small', { class: 'idea' }, '💡 A casa: ' + TIPUS[t.k][1]) : null))));
    } else wrap.append(h('p', { class: 'muted' }, 'Encara no hi ha cap pràctica feta.'));
    // darreres activitats
    const ss = p.sessions.filter(s => s.conc === 'desenes').slice(-6).reverse();
    if (ss.length) wrap.append(h('h4', null, 'Darreres activitats'), h('ul', { class: 'sess-list' }, ss.map(s => h('li', null,
      new Date(s.d).toLocaleDateString('ca', { day: 'numeric', month: 'short' }) + ' · ' + (s.mode === 'memoria' ? 'Memòria' : 'Pràctica') + ' · ' + C.nivells[(s.nivell || 1) - 1].nom + ' · ' + '★'.repeat(s.stars || 0)))));
    return wrap;
  }

  M.registraPares({
    id: 'desenes', resum, detall,
    accions: p => [{ label: 'Obre tots els nivells de les desenes', run: async () => { const d = M.conc('desenes', p); d.obert = C.nivells.length; M.toast('Nivells oberts'); } }],
    merge(cur, inc) {
      cur.obert = Math.max(cur.obert || 1, inc.obert || 1);
      for (const [k, v] of Object.entries(inc.nivells || {})) { const c = cur.nivells[k]; cur.nivells[k] = !c ? v : { rondes: Math.max(c.rondes || 0, v.rondes || 0), best: Math.max(c.best || 0, v.best || 0), fet: c.fet || v.fet }; }
      for (const [k, v] of Object.entries(inc.nums || {})) { const c = cur.nums[k]; cur.nums[k] = !c ? v : { ok: Math.max(c.ok, v.ok), ko: Math.max(c.ko, v.ko), last: Math.max(c.last, v.last) }; }
      for (const [k, v] of Object.entries(inc.tipus || {})) { const c = cur.tipus[k]; cur.tipus[k] = !c ? v : { ok: Math.max(c.ok, v.ok), ko: Math.max(c.ko, v.ko) }; }
      cur.vist = Object.assign({}, inc.vist || {}, cur.vist || {});
    }
  });
})(window.M);
