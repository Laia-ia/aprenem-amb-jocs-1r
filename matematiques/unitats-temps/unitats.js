/* Unitats de temps · nivells, preguntes, pràctica curta, jocs i pantalles.
   Rellotge (nivells 1–4) i calendari (nivells 5–8) a la mateixa web. */
'use strict';
(function (M) {
  const { h } = M;
  const R = M.REL, CAL = M.CAL, UT = M.UT;
  const ID = 'unitats-temps';
  const C = M.concepte(ID);
  const NIV = C.nivells;
  const RONDA = 6; // preguntes per pràctica: curt, per a 1r

  /* ---------- Una sola escala (ordre de Barcanova): dies, setmanes, mesos, estacions; després el rellotge ----------
     Les preguntes del rellotge fan servir el nivell dins del bloc (1–4): rl(lv). */
  const BLOCS = C.blocs;
  const blocDe = lv => BLOCS.find(b => lv >= b.de && lv <= b.fins);
  const rl = lv => lv >= 5 ? lv - 4 : lv;
  const esRellotge = lv => lv >= 5;

  /* ---------- Hores de cada nivell del rellotge (minuts, rellotge de 12 h) ---------- */
  const hora = () => M.rand(1, 12) % 12 * 60;
  const HORES = {
    1: () => hora() + M.pick([0, 0, 0, 15, 30, 45]),
    2: () => hora(),
    3: () => hora() + M.pick([0, 30, 30]),
    4: () => hora() + M.pick([0, 15, 30, 45, 15, 45])
  };
  const wpick = obj => { const e = Object.entries(obj); let r = Math.random() * e.reduce((s, x) => s + x[1], 0); for (const [k, w] of e) { r -= w; if (r <= 0) return k; } return e[0][0]; };
  const TIPUS = {
    1: { diaDesp: 2, diaAbans: 2, dema: 2, ahir: 1, escola: 2, serieDies: 2 },
    2: { calSetmana: 3, calDia: 2, calQuants: 2, calToca: 2, setDies: 1 },
    3: { mesDesp: 3, mesAbans: 2, serieMesos: 2, quantsMesos: 1, primerUltim: 1 },
    4: { estMes: 3, estSigne: 3, estDesp: 2, estMesos: 1 },
    5: { quina: 2, curta: 2, llarga: 2, enpunt: 2 },
    6: { llegeix: 3, posa: 2, tria: 2, activitat: 2 },
    7: { llegeix: 3, posa: 2, tria: 2, onCurta: 2 },
    8: { llegeix: 2, tria: 2, onCurta: 1, quarts: 2 } // els quarts, només per conèixer-los (orientacions de 1r i 2n)
  };

  /* ---------- Progrés ---------- */
  const cd = () => M.conc(ID);
  function recordar(q, ok) {
    const c = cd(); if (!c) return;
    const t = c.tipus[q.type] || (c.tipus[q.type] = { ok: 0, ko: 0 });
    if (ok) t.ok++; else t.ko++;
    if (q.n != null) { const f = c.nums[q.n] || (c.nums[q.n] = { ok: 0, ko: 0, last: 0 }); if (ok) f.ok++; else f.ko++; f.last = Date.now(); }
    M.saveSoon();
  }
  const fet = n => !!((cd() || {}).nivells[n] || {}).fet;
  /* Obert: el primer, o si l'anterior està superat (o si la família l'ha obert) */
  const obert = n => n >= 1 && n <= NIV.length && (n === 1 || fet(n - 1) || ((cd() || {}).obert || 1) >= n);
  const proposat = () => { const o = NIV.map(x => x.n).filter(obert); return o.find(n => !fet(n)) || o[o.length - 1]; };

  /* ---------- Ajudes ---------- */
  const unics = (ans, cands, n = 3, key = x => x) => {
    const out = [ans], vist = new Set([key(ans)]);
    for (const c of cands) { if (out.length >= n) break; if (c != null && !vist.has(key(c))) { vist.add(key(c)); out.push(c); } }
    return M.shuffle(out);
  };
  const norm = t => ((t % 720) + 720) % 720;
  const txt = s => h('span', { class: 'txt' }, s);
  const curtaHint = t => t % 60 === 0 ? 'Mira l\'agulla curta, la blava: a quin número apunta? La llarga al 12 vol dir «en punt».'
    : 'Compta els colors per on ha passat la llarga des del 12: cada color és un quart. Després mira cap a quin número va la curta.';
  /* Errors típics per a les opcions: una hora abans (dir l'hora que ja ha passat), una hora després, i quarts barrejats */
  const errorsHora = t => {
    const m = t % 60;
    if (m === 0) return [t + 60, t - 60, (t / 60 % 12) * 60 === 0 ? 360 : t + 120];
    return M.shuffle([t - 60, t + (m === 15 ? 30 : -30), t + 60, t + (m === 45 ? -30 : 15 * (m === 15 ? 2 : 1))]);
  };

  /* ---------- Preguntes ----------
     Cada pregunta: { type, n, say, visual, mode: 'choice'|'num'|'posa'|'toca'|'pick', answer, choices:[{v, el}], hint(), done() }
     Les pistes mai donen el resultat: expliquen com pensar-ho i ressalten el dibuix. */
  const G = {};
  // Nivell 5: les agulles
  G.quina = () => {
    const t = HORES[1](), quina = M.pick(['curta', 'llarga']);
    const r = UT.rell(t, { destaca: quina, amagaTitol: true });
    return { type: 'quina', say: 'Quina agulla brilla?', visual: r.el, mode: 'choice', answer: quina,
      choices: M.shuffle([{ v: 'curta', el: txt('La curta: diu l\'hora') }, { v: 'llarga', el: txt('La llarga: diu els minuts') }]),
      hint: () => 'Compara-les: una és més curta i més gruixuda, l\'altra és més llarga i prima.', done: () => txt(quina === 'curta' ? 'La curta, la blava, diu l\'hora.' : 'La llarga diu els minuts.') };
  };
  G.curta = () => {
    const t = hora(), n = R.h12(t / 60);
    const r = UT.rell(t, { amagaTitol: true });
    return { type: 'curta', n, say: 'On apunta l\'agulla curta?', visual: r.el, mode: 'choice', answer: n,
      choices: unics(n, M.shuffle([R.h12(n + 1), R.h12(n - 1), 12])).map(v => ({ v, el: M.h('span', { class: 'num-gran' }, String(v)) })),
      hint: () => { r.opcions({ destaca: 'curta' }); return 'La curta és la blava i gruixuda. Segueix-la fins al número del final.'; }, done: () => txt('La curta apunta al ' + n + '.') };
  };
  G.llarga = () => {
    const t = hora() + M.pick([0, 15, 30, 45]), n = (t % 60) / 5 || 12;
    const r = UT.rell(t, { amagaTitol: true });
    return { type: 'llarga', n, say: 'On apunta l\'agulla llarga?', visual: r.el, mode: 'choice', answer: n,
      choices: [12, 3, 6, 9].map(v => ({ v, el: h('span', { class: 'num-gran' }, String(v)) })),
      hint: () => { r.opcions({ destaca: 'llarga' }); return 'La llarga és la negra i prima. Segueix-la fins a la vora del rellotge.'; }, done: () => txt('La llarga apunta al ' + n + '.') };
  };
  G.enpunt = () => {
    const si = M.rand(0, 1) === 1, t = hora() + (si ? 0 : M.pick([15, 30, 45]));
    const r = UT.rell(t, { amagaTitol: true });
    return { type: 'enpunt', say: 'És en punt?', visual: r.el, mode: 'choice', answer: si,
      choices: [{ v: true, el: txt('👍 Sí') }, { v: false, el: txt('✋ No') }],
      hint: () => { r.opcions({ destaca: 'llarga' }); return 'En punt vol dir que la llarga mira amunt, al 12.'; }, done: () => [UT.fraseEl(t)] };
  };
  // Nivells 6–8: llegir, posar, triar
  G.llegeix = lv => {
    const t = HORES[lv]();
    const r = UT.rell(t, { amagaTitol: true, quarts: lv === 4 });
    return { type: 'llegeix', n: t, say: 'Quina hora és?', visual: r.el, mode: 'choice', answer: t,
      choices: unics(t, errorsHora(t).map(norm)).map(v => ({ v, el: UT.fraseEl(v) })),
      hint: () => { r.opcions({ destaca: 'curta', quarts: t % 60 !== 0 }); return curtaHint(t); }, done: () => [UT.fraseEl(t), ' ', R.digital(t, false, 'dig-petit')] };
  };
  G.posa = lv => {
    const t = HORES[lv](), pas = lv === 2 ? 60 : lv === 3 ? 30 : 15;
    let ini = hora(); if (ini === t) ini = norm(ini + 120);
    return { type: 'posa', n: t, mode: 'posa', answer: t, pas, ini, quarts: lv >= 3,
      sayEl: () => h('h2', { class: 'say txt' }, 'Posa el rellotge a ', h('span', { class: 'frase-hora', style: t % 60 ? { '--q': R.QCOLORS[t % 60 / 15 - 1] } : null }, R.frase(t)), '.'),
      hint: () => t % 60 === 0 ? (pas >= 60 ? 'Mou la curta (la blava) fins al número de l\'hora. La llarga es queda al 12.' : 'En punt: la llarga al 12. Després mou fins que la curta arribi al número de l\'hora.')
        : t % 60 === 30 ? 'Dos quarts: la llarga fa mitja volta i mira avall, al 6. La curta ha de quedar entre dos números, abans del que diem.'
          : 'Cada quart, la llarga avança un color. Compta els quarts des del 12. La curta va cap al número que diem.',
      done: () => [UT.fraseEl(t)] };
  };
  G.tria = lv => {
    const t = HORES[lv]();
    const opts = unics(t, errorsHora(t).map(norm));
    return { type: 'tria', n: t, say: null, sayEl: () => h('h2', { class: 'say txt' }, 'On diu ', UT.fraseEl(t), '?'), mode: 'pick', answer: t,
      choices: opts.map(v => ({ v, el: UT.petit(v, { amagaTitol: true, quarts: lv === 4 }) })),
      hint: () => curtaHint(t), done: () => [UT.fraseEl(t)] };
  };
  G.activitat = () => {
    const a = M.pick(UT.ACTIVITATS), t = norm(a.t);
    const opts = unics(t, errorsHora(t).map(norm));
    return { type: 'activitat', n: t, sayEl: () => h('h2', { class: 'say txt' }, h('span', { 'aria-hidden': 'true' }, a.e + ' '), a.a + ' a ' + R.frase(a.t) + '. Quin rellotge ho diu?'), mode: 'pick', answer: t,
      choices: opts.map(v => ({ v, el: UT.petit(v, { amagaTitol: true }) })),
      hint: () => 'Busca el rellotge on la curta apunta al número de l\'hora. La llarga ha de ser al 12.', done: () => [UT.fraseEl(t)] };
  };
  G.onCurta = lv => {
    const t = lv === 3 ? hora() + M.pick([30, 30, 0]) : hora() + M.pick([15, 30, 45, 0]);
    const n = R.h12(Math.floor(t / 60)), nx = R.h12(n + 1);
    const r = UT.rell(t, { curta: false, amagaTitol: true, quarts: lv === 4 });
    const ans = t % 60 === 0 ? 'al' : 'entre';
    return { type: 'onCurta', n: t, sayEl: () => h('h2', { class: 'say txt' }, UT.fraseEl(t), ' On ha d\'anar l\'agulla curta?'), visual: r.el, mode: 'choice', answer: ans,
      choices: [{ v: 'al', el: txt('Al ' + n) }, { v: 'entre', el: txt('Entre el ' + n + ' i el ' + nx) }, { v: 'al2', el: txt('Al ' + nx) }],
      hint: () => t % 60 === 0 ? 'En punt, la curta apunta just al número de l\'hora.' : 'Quan no és en punt, la curta va de camí cap a l\'hora que diem: encara no hi ha arribat.',
      done: () => { r.opcions({ curta: true }); return [txt(t % 60 === 0 ? 'Just al ' + n + '.' : 'Entre el ' + n + ' i el ' + nx + ': va cap al ' + nx + '.')]; } };
  };
  G.quarts = () => {
    const q = M.rand(1, 3), t = hora() + q * 15;
    const r = UT.rell(t, { quarts: true, curta: false, amagaTitol: true });
    return { type: 'quarts', n: q, say: 'Quants quarts ha fet la llarga des del 12?', visual: r.el, mode: 'choice', answer: q,
      choices: [1, 2, 3].map(v => ({ v, el: h('span', { class: 'num-gran' }, String(v)) })),
      hint: () => 'Comença al 12 i segueix el camí de la llarga. Compta els colors per on ha passat.', done: () => txt(['', 'Un quart', 'Dos quarts', 'Tres quarts'][q] + '.') };
  };

  // Nivell 1: els dies de la setmana
  const dies = (ans, cands) => unics(ans, cands.map(i => (i + 7) % 7)).map(v => ({ v, el: CAL.fitxaDia(v) }));
  const filaDies = (i, dir) => h('div', { class: 'veins' }, dir > 0 ? [CAL.fitxaDia(i), h('span', { class: 'arrow' }, '→'), h('span', { class: 'qbox' }, '?')] : [h('span', { class: 'qbox' }, '?'), h('span', { class: 'arrow' }, '←'), CAL.fitxaDia(i)]);
  const pistaDies = (visual, i) => { visual.after(h('div', { class: 'fitxes petites' }, CAL.DIES.map((d, k) => CAL.fitxaDia(k, { marca: k === i })))); };
  G.diaDesp = () => { const i = M.rand(0, 6), a = (i + 1) % 7, v = filaDies(i, 1);
    return { type: 'diaDesp', n: a, say: 'Quin dia ve després?', visual: v, mode: 'choice', answer: a, choices: dies(a, [i - 1, i + 2, i]), hint: () => { pistaDies(v, i); return 'Digues els dies en ordre, des del dilluns, i para al que ve.'; }, done: () => [CAL.fitxaDia(i), ' → ', CAL.fitxaDia(a)] }; };
  G.diaAbans = () => { const i = M.rand(0, 6), a = (i + 6) % 7, v = filaDies(i, -1);
    return { type: 'diaAbans', n: a, say: 'Quin dia ve abans?', visual: v, mode: 'choice', answer: a, choices: dies(a, [i + 1, i - 2, i]), hint: () => { pistaDies(v, i); return 'Digues els dies en ordre. Quin dius just abans?'; }, done: () => [CAL.fitxaDia(a), ' ← ', CAL.fitxaDia(i)] }; };
  G.dema = () => { const i = M.rand(0, 6), a = (i + 1) % 7;
    return { type: 'dema', n: a, sayEl: () => h('h2', { class: 'say txt' }, 'Si avui és ', h('b', null, CAL.DIES[i]), ', demà què serà?'), mode: 'choice', answer: a, choices: dies(a, [i - 1, i, i + 2]), hint: () => 'Demà és el dia de després d\'avui.', done: () => [txt('Avui ' + CAL.DIES[i] + ', demà ' + CAL.DIES[a] + '.')] }; };
  G.ahir = () => { const i = M.rand(0, 6), a = (i + 6) % 7;
    return { type: 'ahir', n: a, sayEl: () => h('h2', { class: 'say txt' }, 'Si avui és ', h('b', null, CAL.DIES[i]), ', ahir què va ser?'), mode: 'choice', answer: a, choices: dies(a, [i + 1, i, i - 2]), hint: () => 'Ahir és el dia d\'abans d\'avui.', done: () => [txt('Ahir ' + CAL.DIES[a] + ', avui ' + CAL.DIES[i] + '.')] }; };
  G.escola = () => { const i = M.pick([0, 1, 2, 3, 4, 5, 6, 5, 6]), cap = CAL.esCapDeSetmana(i);
    return { type: 'escola', n: i, sayEl: () => h('h2', { class: 'say txt' }, 'El ', h('b', null, CAL.DIES[i]), ', anem a l\'escola?'), mode: 'choice', answer: !cap,
      choices: [{ v: true, el: txt('🏫 Sí, és dia d\'escola') }, { v: false, el: txt('🏡 No, és cap de setmana') }], hint: () => 'El cap de setmana són els dos últims dies de la setmana.', done: () => [txt(cap ? 'El ' + CAL.DIES[i] + ' és cap de setmana.' : 'El ' + CAL.DIES[i] + ' és dia d\'escola.')] }; };
  G.serieDies = () => { const s = M.rand(0, 6), gap = M.rand(1, 2), seq = [0, 1, 2, 3].map(k => (s + k) % 7), a = seq[gap];
    return { type: 'serieDies', n: a, say: 'Quin dia falta?', visual: h('div', { class: 'serie' }, seq.map((d, k) => k === gap ? h('span', { class: 'qbox' }, '?') : CAL.fitxaDia(d))), mode: 'choice', answer: a, choices: dies(a, [a + 1, a - 1, a + 3]), hint: () => 'Llegeix els dies en veu alta, en ordre. Quin et salta?', done: () => [CAL.fitxaDia(a)] }; };

  G.setDies = () => ({ type: 'setDies', say: 'Quants dies té una setmana?', visual: h('div', { class: 'fitxes petites' }, CAL.DIES.map((d, k) => CAL.fitxaDia(k))), mode: 'num', answer: 7, hint: () => 'Compta els dies d\'un en un, del dilluns al diumenge.', done: () => txt('Una setmana té 7 dies.') });

  // Nivell 3: els mesos
  const mesos = (ans, cands) => unics(ans, cands.map(i => (i + 12) % 12)).map(v => ({ v, el: CAL.fitxaMes(v) }));
  const filaMes = (i, dir) => h('div', { class: 'veins' }, dir > 0 ? [CAL.fitxaMes(i), h('span', { class: 'arrow' }, '→'), h('span', { class: 'qbox' }, '?')] : [h('span', { class: 'qbox' }, '?'), h('span', { class: 'arrow' }, '←'), CAL.fitxaMes(i)]);
  const pistaRoda = (visual, i) => visual.after(CAL.roda({ marca: i, petita: true }));
  G.mesDesp = () => { const i = M.rand(0, 11), a = (i + 1) % 12, v = filaMes(i, 1);
    return { type: 'mesDesp', n: a, say: 'Quin mes ve després?', visual: v, mode: 'choice', answer: a, choices: mesos(a, [i - 1, i + 2, i + 6]), hint: () => { pistaRoda(v, i); return 'Busca el mes a la roda i avança un pas.'; }, done: () => [CAL.fitxaMes(i), ' → ', CAL.fitxaMes(a)] }; };
  G.mesAbans = () => { const i = M.rand(0, 11), a = (i + 11) % 12, v = filaMes(i, -1);
    return { type: 'mesAbans', n: a, say: 'Quin mes ve abans?', visual: v, mode: 'choice', answer: a, choices: mesos(a, [i + 1, i - 2, i + 6]), hint: () => { pistaRoda(v, i); return 'Busca el mes a la roda i fes un pas enrere.'; }, done: () => [CAL.fitxaMes(a), ' ← ', CAL.fitxaMes(i)] }; };
  G.serieMesos = () => { const s = M.rand(0, 11), gap = M.rand(1, 2), seq = [0, 1, 2, 3].map(k => (s + k) % 12), a = seq[gap];
    return { type: 'serieMesos', n: a, say: 'Quin mes falta?', visual: h('div', { class: 'serie' }, seq.map((d, k) => k === gap ? h('span', { class: 'qbox' }, '?') : CAL.fitxaMes(d))), mode: 'choice', answer: a, choices: mesos(a, [a + 1, a - 1, a + 4]), hint: () => 'Digues els mesos en ordre des del gener i escolta quin falta.', done: () => [CAL.fitxaMes(a)] }; };
  G.quantsMesos = () => ({ type: 'quantsMesos', say: 'Quants mesos té un any?', visual: CAL.roda({ amaga: null, petita: true }), mode: 'num', answer: 12, hint: () => 'Compta els trossos de la roda, d\'un en un.', done: () => txt('Un any té 12 mesos.') });
  G.primerUltim = () => { const primer = M.rand(0, 1) === 1, a = primer ? 0 : 11;
    return { type: 'primerUltim', n: a, say: primer ? 'Quin és el primer mes de l\'any?' : 'Quin és l\'últim mes de l\'any?', mode: 'choice', answer: a, choices: mesos(a, primer ? [11, 8, 1] : [0, 5, 10]), hint: () => primer ? 'És el mes de Cap d\'Any, quan comença l\'any nou.' : 'És el mes de Nadal.', done: () => [CAL.fitxaMes(a)] }; };

  // Nivell 4: les estacions
  const estOpts = ans => CAL.ORDRE_EST.map(e => ({ v: e.id, el: CAL.fitxaEst(e) }));
  G.estMes = () => { const e = M.pick(CAL.ESTACIONS), m = M.pick(e.mesos);
    return { type: 'estMes', n: m, sayEl: () => h('h2', { class: 'say txt' }, 'De quina estació és el mes ', h('b', null, CAL.del(m)), '?'), mode: 'choice', answer: e.id, choices: estOpts(),
      hint: () => 'Pensa què passa aquest mes: fa fred o calor? Hi ha flors o cauen les fulles?', done: () => [CAL.fitxaMes(m), ' → ', CAL.fitxaEst(e)] }; };
  G.estSigne = () => { const e = M.pick(CAL.ESTACIONS), s = M.pick(e.signes);
    return { type: 'estSigne', n: e.id, sayEl: () => h('h2', { class: 'say txt' }, s, ' Quina estació és?'), mode: 'choice', answer: e.id, choices: estOpts(),
      hint: () => 'Tanca els ulls i imagina-ho: quina roba portes? Fa fred o calor?', done: () => [CAL.fitxaEst(e)] }; };
  G.estDesp = () => { const k = M.rand(0, 3), e = CAL.ORDRE_EST[k], a = CAL.ORDRE_EST[(k + 1) % 4];
    return { type: 'estDesp', n: a.id, sayEl: () => h('h2', { class: 'say txt' }, 'Després ', /^[aeiou]/.test(e.nom) ? 'de l\'' : 'de la ', e.nom, ', quina estació ve?'), mode: 'choice', answer: a.id, choices: estOpts(),
      hint: () => 'Les estacions van en roda: tardor, hivern, primavera, estiu… i torna a començar.', done: () => [CAL.fitxaEst(e), ' → ', CAL.fitxaEst(a)] }; };
  G.estMesos = () => ({ type: 'estMesos', say: 'Quantes estacions té un any?', mode: 'num', answer: 4, visual: CAL.roda({ petita: true }), hint: () => 'Compta els dibuixets del mig de la roda.', done: () => txt('Un any té 4 estacions.') });

  // Nivell 2: les setmanes al calendari (el mes d'ara)
  const ara = () => { const d = new Date(); return { any: d.getFullYear(), mes: d.getMonth(), avui: d.getDate() }; };
  G.calDia = () => { const { any, mes } = ara(); const f = CAL.full(any, mes, {}); const d = M.rand(1, f.dies); f.marca([d]); const a = f.diaSetmana(d);
    return { type: 'calDia', n: a, sayEl: () => h('h2', { class: 'say txt' }, 'Quin dia de la setmana és el ', h('b', null, String(d)), '?'), visual: f, mode: 'choice', answer: a, choices: dies(a, [a + 1, a - 1, a + 2]),
      hint: () => 'Posa el dit al ' + d + ' i puja per la seva columna fins a dalt.', done: () => [txt('El ' + d + ' és ' + CAL.DIES[a] + '.')] }; };
  G.calSetmana = () => { const { any, mes } = ara(); const f = CAL.full(any, mes, {}); const d = M.rand(1, f.dies - 7); f.marca([d]); const a = d + 7;
    return { type: 'calSetmana', n: a, sayEl: () => h('h2', { class: 'say txt' }, 'Quin dia serà una setmana després del ', h('b', null, String(d)), '?'), visual: f, mode: 'num', answer: a,
      hint: () => { f.columna(f.diaSetmana(d)); return 'Una setmana són 7 dies. Al calendari, baixa una fila des del ' + d + ', a la mateixa columna.'; }, done: () => [txt(d + ' + 7 dies = ' + a)] }; };
  G.calQuants = () => { const { any, mes } = ara(); const f = CAL.full(any, mes, {}); const i = M.rand(0, 6); let a = 0; for (let x = 1; x <= f.dies; x++) if (f.diaSetmana(x) === i) a++;
    return { type: 'calQuants', n: a, sayEl: () => h('h2', { class: 'say txt' }, 'Quants ', h('b', null, CAL.DIES[i]), ' hi ha aquest mes?'), visual: f, mode: 'num', answer: a,
      hint: () => { f.columna(i); return 'Busca la columna ' + CAL.DIES_CURT[i] + ' i compta els números que hi ha a sota.'; }, done: () => [txt('Aquest mes hi ha ' + a + ' ' + CAL.DIES[i] + '.')] }; };
  G.calToca = () => { const { any, mes } = ara(); const i = M.rand(0, 6), quin = M.rand(0, 1);
    const tmp = CAL.full(any, mes, {}); const ds = []; for (let x = 1; x <= tmp.dies; x++) if (tmp.diaSetmana(x) === i) ds.push(x);
    const a = ds[quin];
    return { type: 'calToca', n: a, sayEl: () => h('h2', { class: 'say txt' }, 'Toca el ', ['primer', 'segon'][quin], ' ', h('b', null, CAL.DIES[i]), ' del mes.'), mode: 'toca', answer: a, any, mes, col: i,
      hint: () => 'Busca la columna ' + CAL.DIES_CURT[i] + ' i baixa des de dalt: el primer número és el primer ' + CAL.DIES[i] + '.', done: () => [txt('El ' + ['primer', 'segon'][quin] + ' ' + CAL.DIES[i] + ' és el ' + a + '.')] }; };

  function makeQuestions(lv, count, mix) {
    const out = [];
    for (let i = 0; i < count; i++) {
      let l = lv;
      const b = blocDe(lv);
      if (mix && lv > b.de && i % 3 === 2) l = M.rand(b.de, lv - 1); // repàs d'un nivell anterior del mateix bloc
      let t = wpick(TIPUS[l]), tries = 0;
      while (out.length && out[out.length - 1].type === t && tries++ < 5) t = wpick(TIPUS[l]);
      const q = G[t](rl(l)); q.lv = l;
      out.push(q);
    }
    return out;
  }

  /* ---------- Ronda de pràctica ---------- */
  function ronda(main, lv, { mix = false, back } = {}) {
    const qs = makeQuestions(lv, RONDA, mix);
    let i = 0, ko = 0, firstTry = 0;
    const retried = new Set();
    const total = qs.length;
    const dots = h('div', { class: 'dots', 'aria-hidden': 'true' }, qs.map(() => h('i')));
    const box = h('div', { class: 'qbox-wrap' });
    main.append(M.pageHead(NIV[lv - 1].nom, { back, emoji: '✏️', sub: null }), dots, box);
    M.onLeave(() => M.releaseBusy());
    next();

    function next() {
      M.releaseBusy();
      if (i >= qs.length) return finish();
      if (M.checkTime()) return;
      M.busy = true;
      show(qs[i]);
    }
    function show(q) {
      let tries = 0;
      M._q = q; // per a les proves automàtiques
      const hintBox = h('div', { class: 'hint', hidden: true, 'aria-live': 'polite' });
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const card = h('section', { class: 'card qcard' }, q.sayEl ? q.sayEl() : h('h2', { class: 'say txt' }, q.say), q.visual || null);
      box.replaceChildren(card);
      const answerArea = h('div', { class: 'answer' });
      card.append(answerArea, hintBox, fb);
      M.$$('i', dots).forEach((d, k) => d.className = k < i ? 'done' : k === i ? 'cur' : '');
      const endavant = () => { const nx = h('button', { class: 'btn btn-primary btn-lg wide', type: 'button', onclick: () => { i++; next(); } }, 'Endavant →'); fb.append(nx); nx.focus(); };

      const submit = v => {
        if (v === q.answer) {
          recordar(q, tries === 0);
          if (tries === 0) firstTry++;
          lock();
          fb.replaceChildren(h('p', { class: 'good txt' }, M.pick(['Molt bé!', 'Genial!', 'Ben fet!', 'Perfecte!']) + ' 🎉'), h('p', { class: 'done-line' }, q.done()));
          M.bounce(card);
          endavant();
        } else {
          tries++;
          M.shake(card);
          if (tries === 1) {
            hintBox.hidden = false;
            hintBox.replaceChildren(h('span', { class: 'hint-ico', 'aria-hidden': 'true' }, '💡'), h('span', { class: 'txt' }, q.hint()));
            fb.replaceChildren(h('p', { class: 'bad txt' }, 'Gairebé! Mira la pista i torna-hi.'));
            reset();
          } else {
            recordar(q, false);
            ko++;
            lock();
            if (!retried.has(q) && qs.length < total + 2) { retried.add(q); const again = G[q.type](rl(q.lv)); again.lv = q.lv; qs.push(again); dots.append(h('i')); }
            fb.replaceChildren(h('p', { class: 'bad txt' }, 'Aquesta costa una mica. La tornarem a provar!'), h('p', { class: 'done-line' }, q.done()));
            endavant();
          }
        }
      };
      let reset = () => {}, lock = () => {};
      if (q.mode === 'num') {
        const kp = M.keypad(submit, { maxLen: 2 });
        answerArea.append(h('div', { class: 'answer-line' }, kp.display), kp.el);
        reset = () => kp.clear(); lock = () => { kp.disabled = true; answerArea.classList.add('locked'); };
      } else if (q.mode === 'choice' || q.mode === 'pick') {
        const row = h('div', { class: 'choices' + (q.mode === 'pick' ? ' pick pick-rell' : ' choices-txt') }, q.choices.map(it => h('button', { class: 'choice', type: 'button', onclick: e => { const b = e.currentTarget; if (b.disabled) return; if (it.v !== q.answer) b.disabled = true; submit(it.v); } }, it.el)));
        answerArea.append(row);
        lock = () => M.$$('.choice', row).forEach(b => { b.disabled = true; });
      } else if (q.mode === 'posa') {
        const r = UT.mou({ t: q.ini, pas: q.pas, quarts: q.quarts });
        M._r = r; // per a les proves automàtiques
        const go = h('button', { class: 'btn btn-primary btn-lg wide', type: 'button', onclick: () => submit(r.get()) }, '✓ Ja està');
        answerArea.append(r.wrap, go);
        lock = () => { go.disabled = true; answerArea.classList.add('locked'); };
      } else if (q.mode === 'toca') {
        const f = CAL.full(q.any, q.mes, { tap: (d, el) => {
          if (answerArea.classList.contains('locked')) return;
          f.marca([d], d === q.answer ? 'bona' : 'dolenta');
          submit(d);
        } });
        answerArea.append(f);
        const orig = q.hint; q.hint = () => { f.columna(q.col); return orig(); };
        lock = () => answerArea.classList.add('locked');
      }
    }
    async function finish() {
      M.releaseBusy();
      const stars = ko === 0 && firstTry >= total - 1 ? 3 : ko <= 1 ? 2 : 1;
      const c = cd();
      const nv = c.nivells[lv] || (c.nivells[lv] = { rondes: 0, best: 0 });
      nv.rondes++; nv.best = Math.max(nv.best, stars);
      const seguent = lv < NIV.length ? lv + 1 : null, jaObert = seguent && obert(seguent);
      if (stars >= 2 && !nv.fet) nv.fet = Date.now();
      const newLevel = !!(seguent && !jaObert && obert(seguent));
      M.logSession({ mode: 'practica', nivell: lv, ok: total - ko, ko, stars });
      const won = M.addStars(stars);
      M.save();
      box.replaceChildren(fiCard(stars, stars === 3 ? 'Fantàstic!' : stars === 2 ? 'Molt bé!' : 'Bona feina!',
        newLevel ? h('p', { class: 'txt new-level' }, '🔓 Nou nivell: ' + NIV[lv].nom) : null,
        h('div', { class: 'row-btns' },
          newLevel ? h('button', { class: 'btn btn-primary', type: 'button', onclick: () => M.go('nivell/' + (lv + 1)) }, 'Endavant! →') : null,
          h('button', { class: 'btn btn-soft', type: 'button', onclick: () => M.go('practica/' + lv + '?' + (mix ? 'mix=1&' : '') + 't=' + Date.now()) }, '↺ Una altra'),
          h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => M.go(back) }, 'Prou'))));
      M.$$('i', dots).forEach(d => d.className = 'done');
      if (stars === 3) M.confetti();
      if (won) await M.celebrateSticker(won);
      M.checkTime();
    }
  }
  const fiCard = (stars, titol, ...rest) => h('section', { class: 'card center endcard' },
    h('div', { class: 'end-stars', 'aria-label': stars + ' estrelles' }, [1, 2, 3].map(k => h('span', { class: k <= stars ? 'on' : '' }, '★'))),
    h('h2', { class: 'txt' }, titol), rest);
  async function fiJoc(main, lv, mode, stars, ok, ko, titol) {
    M.logSession({ mode, nivell: lv, ok, ko, stars });
    const won = M.addStars(stars);
    if (stars === 3) M.confetti();
    main.append(fiCard(stars, titol, h('div', { class: 'row-btns' }, h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => M.go('nivell/' + lv) }, 'Prou'))));
    M.releaseBusy();
    if (won) await M.celebrateSticker(won);
    M.checkTime();
  }

  /* ---------- Joc de memòria (nivells del rellotge): rellotge ↔ frase ---------- */
  function memoria(main, lv) {
    const r = rl(lv);
    const pairs = r <= 2 ? 3 : 4;
    const ts = new Set(); let g = 0;
    while (ts.size < pairs && g++ < 100) ts.add(r === 1 ? hora() : HORES[r]());
    let cards = [];
    [...ts].forEach(t => { cards.push({ t, k: 'rell' }); cards.push({ t, k: 'frase' }); });
    cards = M.shuffle(cards);
    let open = [], found = 0, misses = 0, lockB = false;
    main.append(M.pageHead('Memòria', { back: 'nivell/' + lv, emoji: '🃏', sub: null }),
      h('p', { class: 'say txt center' }, 'Troba les parelles: el rellotge i la seva hora.'));
    const grid = h('div', { class: 'memo memo-' + cards.length });
    cards.forEach(c => {
      const face = c.k === 'rell' ? UT.petit(c.t, { amagaTitol: true, quarts: r === 4 }) : UT.fraseEl(c.t, 'frase-carta');
      const b = h('button', { class: 'mcard', type: 'button', 'aria-label': 'Carta' }, h('span', { class: 'mback', 'aria-hidden': 'true' }, '⏰'), h('span', { class: 'mface' }, face));
      b.addEventListener('click', () => flip(b, c));
      grid.append(b);
    });
    main.append(grid);
    M.busy = true;
    M.onLeave(() => M.releaseBusy());
    async function flip(b, c) {
      if (lockB || b.classList.contains('up')) return;
      b.classList.add('up'); b.setAttribute('aria-label', c.k === 'rell' ? 'Rellotge' : UT.frase(c.t));
      open.push([b, c]);
      if (open.length < 2) return;
      lockB = true;
      const [[b1, c1], [b2, c2]] = open; open = [];
      if (c1.t === c2.t && c1.k !== c2.k) {
        b1.classList.add('ok'); b2.classList.add('ok'); found++;
        recordar({ type: 'memoria' }, true);
        lockB = false;
        if (found === pairs) fiJoc(main, lv, 'memoria', misses <= 2 ? 3 : misses <= 5 ? 2 : 1, pairs, misses, 'Totes les parelles!');
      } else {
        misses++;
        await M.sleep(1100);
        b1.classList.remove('up'); b2.classList.remove('up');
        b1.setAttribute('aria-label', 'Carta'); b2.setAttribute('aria-label', 'Carta');
        lockB = false;
      }
    }
  }

  /* ---------- Posa en ordre (nivells del calendari) ---------- */
  function ordre(main, lv) {
    let items, titol;
    if (lv === 1) { const s = M.pick([0, 0, M.rand(0, 6)]); items = [0, 1, 2, 3, 4, 5, 6].map(k => ({ el: () => CAL.fitxaDia((s + k) % 7) })); titol = s === 0 ? 'Posa els dies de la setmana en ordre, des del dilluns.' : 'Posa els dies en ordre, començant pel ' + CAL.DIES[s] + '.'; }
    else if (lv === 3) { const s = M.rand(0, 11); items = [0, 1, 2, 3, 4, 5].map(k => ({ el: () => CAL.fitxaMes((s + k) % 12) })); titol = 'Posa els mesos en ordre, començant ' + (/^[aeiou]/.test(CAL.MESOS[s]) ? "per l'" : 'pel ') + CAL.MESOS[s] + '.'; }
    else if (lv === 4) { const s = M.rand(0, 3), e = CAL.ORDRE_EST[s]; items = [0, 1, 2, 3].map(k => ({ el: () => CAL.fitxaEst(CAL.ORDRE_EST[(s + k) % 4]) })); titol = 'Posa les estacions en ordre, començant per ' + (/^[aeiouh]/.test(e.nom) ? "l'" : 'la ') + e.nom + '.'; }
    else { const { any, mes } = ara(); const f = CAL.full(any, mes, {}); const i = M.rand(0, 6); const ds = []; for (let x = 1; x <= f.dies; x++) if (f.diaSetmana(x) === i) ds.push(x); items = ds.map(d => ({ el: () => h('span', { class: 'num-gran' }, String(d)) })); titol = 'Ordena els ' + CAL.DIES[i] + ' d\'aquest mes, del primer a l\'últim. Van de 7 en 7!'; }
    items.forEach((it, k) => { it.k = k; });
    let seg = 0, errors = 0;
    main.append(M.pageHead('Posa en ordre', { back: 'nivell/' + lv, emoji: '🚂', sub: null }), h('p', { class: 'say txt center' }, titol));
    const tren = h('div', { class: 'tren', 'aria-live': 'polite' }, h('span', { class: 'tren-cap', 'aria-hidden': 'true' }, '🚂'));
    const pila = h('div', { class: 'choices pila' });
    M.shuffle(items).forEach(it => {
      const b = h('button', { class: 'choice', type: 'button', onclick: () => {
        if (it.k === seg) { b.remove(); tren.append(h('span', { class: 'vago' }, it.el())); seg++; if (seg === items.length) fiJoc(main, lv, 'ordre', errors === 0 ? 3 : errors <= 2 ? 2 : 1, items.length, errors, 'Tot en ordre!'); }
        else { errors++; M.shake(b); if (errors === 2) M.toast(lv === 2 ? '💡 Busca el número més petit dels que queden.' : '💡 Digues-los en veu alta, en ordre: quin ve ara?'); }
      } }, it.el());
      pila.append(b);
    });
    main.append(h('section', { class: 'card' }, tren, pila));
    M.busy = true;
    M.onLeave(() => M.releaseBusy());
  }

  /* ---------- Pantalles ---------- */
  M.routes.inici = function (main) {
    const c = cd();
    main.append(M.pageHead(C.nom, { back: M.BASE + 'matematiques/index.html', emoji: C.e, color: C.color }));
    const p = proposat();
    main.append(h('a', { class: 'card today', href: '#/practica/' + p + '?mix=1' },
      h('span', { class: 'today-e', 'aria-hidden': 'true' }, '▶'),
      h('span', null, h('small', { class: 'muted txt' }, 'Avui et proposo'), h('br'), h('b', { class: 'txt' }, NIV[p - 1].e + ' ' + NIV[p - 1].nom))));
    const bloc = (tit, e, nivs) => {
      const path = h('ol', { class: 'path' });
      nivs.forEach(nv => {
        const open = obert(nv.n), done = fet(nv.n), best = (c.nivells[nv.n] || {}).best || 0;
        const inner = [h('span', { class: 'pt-e', 'aria-hidden': 'true' }, open ? nv.e : '🔒'),
          h('span', { class: 'pt-txt' }, h('b', { class: 'txt' }, nv.nom), h('small', { class: 'muted txt' }, nv.desc)),
          done ? h('span', { class: 'pt-stars', 'aria-label': best + ' estrelles' }, '★'.repeat(best)) : null];
        path.append(h('li', { class: 'pt' + (open ? '' : ' locked') + (done ? ' done' : '') + (nv.n === p ? ' cur' : '') },
          open ? h('a', { href: '#/nivell/' + nv.n }, inner) : h('span', { 'aria-disabled': 'true' }, inner)));
      });
      return [h('h2', { class: 'bloc-tit txt' }, h('span', { 'aria-hidden': 'true' }, e + ' '), tit), path];
    };
    main.append(...BLOCS.flatMap(b => bloc(b.nom, b.e, NIV.slice(b.de - 1, b.fins))),
      h('div', { class: 'row-btns' }, h('a', { class: 'btn btn-soft', href: '#/explora' }, '🔍 Juga amb el rellotge i el calendari')),
      M.perAdult(h('p', null, 'Vuit nivells en l\'ordre de Barcanova: primer el calendari (dies de la setmana, setmanes, mesos i estacions) i després el rellotge d\'agulles (les agulles, en punt, dos quarts i, per conèixer-los, els quarts). Cada nivell té una explicació, una pràctica de ' + RONDA + ' preguntes i un joc curt.'),
        h('p', null, 'L\'hora sempre es diu amb el sistema de quarts: «un quart de quatre», «dos quarts de quatre», «tres quarts de quatre». Els quarts tenen sempre els mateixos colors.'),
        h('p', null, 'El nivell següent s\'obre quan la pràctica surt bé (2 estrelles o més). També el podeu obrir des de la zona de pares. Si s\'equivoca, surt una pista que explica com pensar-ho, sense dir el resultat.')));
  };

  M.routes.nivell = function (main, [n]) {
    const lv = Math.max(1, Math.min(NIV.length, +n || 1));
    if (!obert(lv)) { M.go('inici'); return; }
    const nv = NIV[lv - 1];
    main.append(M.pageHead(nv.nom, { back: 'inici', emoji: nv.e, sub: nv.desc }));
    main.append(h('div', { class: 'big-menu' },
      h('a', { class: 'bm bm-1', href: '#/entén/' + lv }, h('span', { 'aria-hidden': 'true' }, '👀'), h('b', { class: 'txt' }, 'Entén-ho')),
      h('a', { class: 'bm bm-2', href: '#/practica/' + lv }, h('span', { 'aria-hidden': 'true' }, '✏️'), h('b', { class: 'txt' }, 'Practica')),
      esRellotge(lv) ? h('a', { class: 'bm bm-3', href: '#/joc/' + lv }, h('span', { 'aria-hidden': 'true' }, '🃏'), h('b', { class: 'txt' }, 'Memòria'))
        : h('a', { class: 'bm bm-3', href: '#/joc/' + lv }, h('span', { 'aria-hidden': 'true' }, '🚂'), h('b', { class: 'txt' }, 'Posa en ordre'))));
    main.append(M.perAdult(h('p', null, M.EXPLICA.adult[lv])));
  };

  M.routes['entén'] = function (main, [n, s]) {
    const lv = Math.max(1, Math.min(NIV.length, +n || 1));
    const steps = M.EXPLICA.nivells[lv];
    let k = Math.max(0, Math.min(steps.length - 1, +s || 0));
    main.append(M.pageHead(NIV[lv - 1].nom, { back: 'nivell/' + lv, emoji: '👀' }));
    const tabs = h('div', { class: 'step-dots', role: 'tablist', 'aria-label': 'Passos' });
    const area = h('section', { class: 'card explain' });
    const nav = h('div', { class: 'row-btns' });
    main.append(tabs, area, nav, M.perAdult(h('p', null, M.EXPLICA.adult[lv])));
    function paint() {
      tabs.replaceChildren(...steps.map((st, i) => h('button', { class: 'sd' + (i === k ? ' on' : ''), type: 'button', role: 'tab', 'aria-selected': String(i === k), 'aria-label': 'Pas ' + (i + 1) + ': ' + st.t, onclick: () => { k = i; paint(); } }, String(i + 1))));
      area.replaceChildren(h('h2', { class: 'txt' }, steps[k].t), steps[k].b());
      nav.replaceChildren(...[
        k > 0 ? h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => { k--; paint(); } }, '← Enrere') : null,
        k < steps.length - 1 ? h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { k++; paint(); } }, 'Següent →')
          : h('a', { class: 'btn btn-primary', href: '#/practica/' + lv }, '✏️ Ara practica!')].filter(Boolean));
      const c = cd(); c.vist = c.vist || {}; c.vist[lv] = Date.now(); M.saveSoon();
    }
    paint();
  };

  M.routes.practica = function (main, [n], q) {
    const lv = Math.max(1, Math.min(NIV.length, +n || 1));
    if (!obert(lv)) { M.go('inici'); return; }
    ronda(main, lv, { mix: q.get('mix') === '1', back: q.get('mix') === '1' ? 'inici' : 'nivell/' + lv });
  };
  M.routes.joc = function (main, [n]) {
    const lv = Math.max(1, Math.min(NIV.length, +n || 1));
    if (!obert(lv)) { M.go('inici'); return; }
    if (esRellotge(lv)) memoria(main, lv); else ordre(main, lv);
  };
  M.routes.explora = function (main) {
    main.append(M.pageHead('Explora', { back: 'inici', emoji: '🔍', sub: null }));
    const pas = obert(8) ? 15 : obert(7) ? 30 : 60;
    const d = new Date(), ds = CAL.diaSetmana(d), est = CAL.estacioDe(d.getMonth(), d.getDate());
    main.append(
      h('section', { class: 'card' }, h('h2', { class: 'txt' }, '🕒 El rellotge'), UT.joguina({ t: 180, pas, quarts: pas < 60, digital: true, text: pas >= 60 ? 'Mou l\'agulla curta i llegeix l\'hora.' : 'Mou l\'agulla llarga i llegeix l\'hora.' })),
      h('section', { class: 'card' }, h('h2', { class: 'txt' }, '📅 Avui'),
        h('p', { class: 'txt avui-gran' }, 'Avui és ', h('b', null, CAL.DIES[ds]), ', ', h('b', null, String(d.getDate())), ' ', CAL.del(d.getMonth()), '.'),
        h('p', { class: 'txt' }, 'És ', CAL.esCapDeSetmana(ds) ? 'cap de setmana 🏡' : 'dia d\'escola 🏫', '. Som a ', h('b', { style: { color: est.color } }, est.e + ' ' + est.nom), '.'),
        CAL.full(d.getFullYear(), d.getMonth(), { avui: d.getDate() })));
  };

  M.unitatsTemps = { makeQuestions, G, HORES, TIPUS };
})(window.M);
