/* Les desenes · nivells, exercicis, pràctica curta, joc de memòria i pantalles */
'use strict';
(function (M) {
  const { h } = M;
  const C = M.concepte('desenes');
  const NIV = C.nivells;
  const RONDA = 6; // preguntes per pràctica: curt, per a 1r

  /* ---------- Què toca a cada nivell ---------- */
  const TOTS = ['palets', 'multibase', 'marcs', 'regletes', 'abac', 'diners'];
  const L = {
    1: { nums: () => M.rand(1, 10), mats: ['palets', 'marcs', 'multibase', 'regletes', 'diners'], tipus: { quants: 3, falten: 3, paquet: 2, compara: 2, recta: 1, euros: 1 }, choice: true },
    2: { nums: () => M.rand(10, 20), mats: TOTS, tipus: { quants: 3, du: 3, construeix: 2, paquet: 2, recta: 2, veins: 2, compara: 1, serie: 1, euros: 1 } },
    3: { nums: () => M.rand(1, 9) * 10, mats: TOTS, tipus: { quants: 3, du: 2, construeix: 2, recta: 2, serie: 2, compara: 1, veins: 1, nom: 1, euros: 1 } },
    4: { nums: () => M.rand(21, 50), mats: TOTS, tipus: { quants: 3, du: 3, construeix: 2, recta: 1, veins: 1, compara: 2, descompon: 2, paquet: 1, serie: 1, euros: 2 } },
    5: { nums: () => M.rand(21, 99), mats: TOTS, tipus: { quants: 2, du: 2, construeix: 2, recta: 1, veins: 1, desena: 2, compara: 2, descompon: 2, trenca: 1, nom: 1, euros: 2 } },
    6: { nums: () => M.pick([M.rand(90, 110), M.rand(95, 105), 100]), mats: ['palets', 'multibase', 'regletes', 'abac', 'diners'], tipus: { quants: 3, du: 2, construeix: 2, veins: 3, serie: 2, compara: 1, euros: 1 } },
    7: { nums: () => M.rand(100, 199), mats: ['palets', 'multibase', 'regletes', 'abac', 'diners'], tipus: { quants: 3, du: 2, construeix: 2, recta: 1, veins: 1, desena: 2, compara: 2, descompon: 2, euros: 2 } }
  };
  const wpick = obj => { const e = Object.entries(obj); let r = Math.random() * e.reduce((s, x) => s + x[1], 0); for (const [k, w] of e) { r -= w; if (r <= 0) return k; } return e[0][0]; };

  /* ---------- Progrés ---------- */
  const cd = () => M.conc('desenes');
  function recordar(q, ok) {
    const c = cd(); if (!c) return;
    const now = Date.now();
    const f = c.nums[q.n] || (c.nums[q.n] = { ok: 0, ko: 0, last: 0 });
    if (ok) f.ok++; else f.ko++; f.last = now;
    const t = c.tipus[q.type] || (c.tipus[q.type] = { ok: 0, ko: 0 });
    if (ok) t.ok++; else t.ko++;
    M.saveSoon();
  }
  const obert = () => Math.max(1, Math.min(NIV.length, (cd() || {}).obert || 1));
  const fet = n => !!((cd() || {}).nivells[n] || {}).fet;
  /* Nivell proposat: el primer obert que encara no està fet */
  const proposat = () => { for (let n = 1; n <= obert(); n++) if (!fet(n)) return n; return obert(); };

  /* ---------- Generadors de preguntes ----------
     Cada pregunta: { type, n, say (consigna curta), visual, mode: 'num'|'choice'|'du'|'custom', answer, hint(), done (frase en encertar) }
     Les pistes mai diuen el resultat: expliquen l'estratègia i ressalten el material. */
  const G = {};
  const matOf = lv => M.pick(L[lv].mats.filter(id => !(M.material(id).max && L[lv].maxN > M.material(id).max)));
  const highlight = (root, sel) => { M.$$('.hl', root).forEach(e => e.classList.remove('hl')); if (sel) M.$$(sel, root).forEach(e => e.classList.add('hl')); };
  const choicesNear = (ans, lv, spread = 3) => {
    const set = new Set([ans]);
    const cands = lv >= 3 ? [ans + 10, ans - 10, ans + 1, ans - 1, swap(ans)] : [ans + 1, ans - 1, ans + 2, ans - 2, ans + spread];
    for (const c of M.shuffle(cands)) { if (set.size >= 3) break; if (c >= 0 && c <= 199 && c !== ans) set.add(c); }
    while (set.size < 3) set.add(M.rand(Math.max(0, ans - 5), ans + 5));
    return M.shuffle([...set]);
  };
  const swap = n => { const { c, d, u } = M.parts(n); return u && u !== d ? c * 100 + u * 10 + d : n + 10; };

  G.quants = lv => {
    const n = L[lv].nums(), mat = matOf(lv), m = M.material(mat);
    const visual = M.drawMat(mat, n, { label: 'Quants n\'hi ha?' });
    return { type: 'quants', n, mat, say: 'Quants n\'hi ha?', visual, mode: L[lv].choice ? 'choice' : 'num', answer: n, choices: L[lv].choice ? choicesNear(n, lv) : null,
      hint: () => { highlight(visual, '.g-d, .g-c'); return n >= 10 ? 'Compta primer els ' + m.dd + ' de 10 en 10. Després els solts, d\'1 en 1.' : 'Compta d\'1 en 1. Els grups de 5 t\'ajuden.'; },
      done: () => [M.bigNum(n), ' ', M.duText(n)] };
  };
  G.falten = lv => {
    const k = M.rand(1, 9);
    const visual = h('div', { class: 'mat' }, M.MAT.marc(k));
    return { type: 'falten', n: 10 - k, say: 'Quants en falten per fer 10?', visual, mode: 'choice', answer: 10 - k, choices: choicesNear(10 - k, 1),
      hint: () => { visual.classList.add('hl-empty'); return 'Compta les caselles buides.'; }, done: () => [String(k), ' i ', String(10 - k), ' fan 10 🙌'] };
  };
  G.du = lv => {
    const n = L[lv].nums(), mat = matOf(lv), m = M.material(mat);
    const visual = M.drawMat(mat, n);
    return { type: 'du', n, mat, say: lv >= 6 ? 'Quantes centenes, desenes i unitats?' : 'Quantes desenes i quantes unitats?', visual, mode: 'du', answer: n, centenes: lv >= 6,
      hint: () => { highlight(visual, '.g-d'); return 'Cada ' + m.d + ' és 1 desena. Cada ' + m.u + ' sol és 1 unitat.' + (lv >= 6 ? ' El paquet gran és 1 centena.' : ''); },
      done: () => [M.bigNum(n), ' ', M.duText(n)] };
  };
  G.construeix = lv => {
    const n = L[lv].nums(), mat = M.pick(['palets', 'multibase', 'regletes', 'diners']);
    return { type: 'construeix', n, mat, say: 'Fes aquest número', visual: h('div', { class: 'target' }, M.bigNum(n)), mode: 'custom', answer: n, build: true,
      hint: () => n >= 100 ? 'La primera xifra diu les centenes, la del mig les desenes i l\'última les unitats.' : 'La xifra taronja diu quantes desenes. La verda, quantes unitats.',
      done: () => [M.bigNum(n), ' ', M.duText(n)] };
  };
  G.paquet = lv => {
    const n = lv === 1 ? M.rand(10, 13) : lv === 2 ? M.rand(11, 20) : M.rand(21, 39);
    return { type: 'paquet', n, say: 'Fes paquets de 10. Quants n\'hi ha?', mode: 'custom', answer: n, paquets: true,
      hint: () => 'Toca 10 palets per lligar-los en un paquet.', done: () => [M.bigNum(n), ' ', M.duText(n)] };
  };
  G.recta = lv => {
    let n, a, b, step = 1;
    if (lv === 1) { n = M.rand(1, 10); a = 0; b = 10; }
    else if (lv === 2) { n = M.rand(1, 20); a = 0; b = 20; }
    else if (lv === 3) { n = M.rand(1, 9) * 10; a = 0; b = 100; step = 10; }
    else { n = L[lv].nums(); a = Math.floor(n / 10) * 10 - 10; if (M.rand(0, 1)) a += 10; a = Math.max(lv >= 6 ? 90 : 0, Math.min(a, 180)); b = a + 20; if (n < a || n > b) a = Math.floor(n / 10) * 10, b = a + 20; }
    return { type: 'recta', n, say: 'Toca on és el ' + n, mode: 'custom', answer: n, recta: { a, b, step },
      hint: () => step === 10 ? 'Compta els salts de 10 des del 0.' : b - a <= 10 ? 'Compta les ratlles des del 0, d\'1 en 1.' : 'Busca primer la desena: les ratlles llargues.',
      done: () => [M.bigNum(n), ' ', M.duText(n)] };
  };
  G.veins = lv => {
    let n = L[lv].nums(); if (lv === 6) n = M.pick([99, 100, M.rand(95, 105)]);
    const step = lv === 3 ? 10 : 1;
    const after = M.rand(0, 1) === 1;
    if (!after && n - step < 0) n += step;
    const ans = after ? n + step : n - step;
    const say = step === 10 ? (after ? 'Quina desena ve després?' : 'Quina desena ve abans?') : (after ? 'Quin número ve després?' : 'Quin número ve abans?');
    const visual = h('div', { class: 'veins' }, after ? [M.bigNum(n), h('span', { class: 'arrow' }, '→'), h('span', { class: 'qbox' }, '?')] : [h('span', { class: 'qbox' }, '?'), h('span', { class: 'arrow' }, '←'), M.bigNum(n)]);
    return { type: 'veins', n: ans, say, visual, mode: L[lv].choice ? 'choice' : 'num', answer: ans, choices: L[lv].choice ? choicesNear(ans, lv) : null,
      hint: () => { const lo = step === 10 ? Math.max(0, n - 30) : Math.max(0, Math.floor(n / 10) * 10 - 10), hi = Math.min(200, lo + (step === 10 ? 60 : 30)); const r = M.recta(lo, hi, { step, labels: v => v === n }); r.mark(n); visual.after(r.el); return after ? 'Ve després = ' + (step === 10 ? 'una desena més. Fes un salt de 10.' : 'un més. Fes un salt endavant.') : 'Ve abans = ' + (step === 10 ? 'una desena menys.' : 'un menys. Fes un salt enrere.'); },
      done: () => after ? [M.bigNum(n), ' → ', M.bigNum(ans)] : [M.bigNum(ans), ' ← ', M.bigNum(n)] };
  };
  G.desena = lv => {
    let n = L[lv].nums(); const more = M.rand(0, 1) === 1 || n < 20;
    if (more && n + 10 > 199) n -= 20;
    const ans = more ? n + 10 : n - 10, mat = M.pick(['palets', 'multibase', 'diners']);
    const visual = h('div', null, M.drawMat(mat, n, { small: true }), h('p', { class: 'center bigq' }, M.bigNum(n), h('span', { class: 'txt' }, more ? ' + 1 desena' : ' − 1 desena')));
    return { type: 'desena', n: ans, say: more ? 'I si hi afegim una desena?' : 'I si en traiem una desena?', visual, mode: 'num', answer: ans,
      hint: () => 'Només canvia la xifra de les desenes. Les unitats es queden igual.', done: () => [M.bigNum(n), more ? ' + 10 = ' : ' − 10 = ', M.bigNum(ans)] };
  };
  G.compara = lv => {
    let a = L[lv].nums(), b = L[lv].nums(), tries = 0;
    while ((a === b || (lv >= 4 && Math.floor(a / 10) === Math.floor(b / 10) && M.rand(0, 2))) && tries++ < 20) b = L[lv].nums();
    if (a === b) b = a + 1;
    const mat = matOf(lv);
    const opts = [a, b];
    return { type: 'compara', n: Math.max(a, b), say: 'Quin és més gran?', mode: 'pick', answer: Math.max(a, b), pick: opts.map(v => ({ v, el: h('span', { class: 'pick-in' }, M.bigNum(v), M.drawMat(mat, v, { small: lv > 2 })) })),
      hint: () => lv === 1 ? 'Quin en té més? Compta\'ls.' : 'Mira primer les desenes: qui té més ' + M.material(mat).dd + '?',
      done: () => [M.bigNum(Math.max(a, b)), h('span', { class: 'txt' }, ' és més gran que '), M.bigNum(Math.min(a, b))] };
  };
  G.serie = lv => {
    const step = lv === 3 || lv === 6 ? 10 : 1;
    let s = lv === 3 ? M.rand(0, 5) * 10 : lv === 6 ? M.rand(6, 8) * 10 : L[lv].nums() - 2;
    s = Math.max(lv === 3 ? 0 : 1, s);
    const seq = [s, s + step, s + 2 * step, s + 3 * step];
    const gap = M.rand(1, 3);
    const ans = seq[gap];
    const visual = h('div', { class: 'serie' }, seq.map((v, i) => i === gap ? h('span', { class: 'qbox' }, '?') : M.bigNum(v)));
    return { type: 'serie', n: ans, say: 'Quin número falta?', visual, mode: 'num', answer: ans,
      hint: () => step === 10 ? 'Cada vegada hi ha un paquet més: una desena més.' : 'Cada vegada n\'hi ha un més.', done: () => [M.bigNum(ans)] };
  };
  G.descompon = lv => {
    const n = L[lv].nums(); const { c, d, u } = M.parts(n);
    const which = M.pick(u ? ['d', 'u', 'n'] : ['d', 'n']);
    const tens = d * 10, hundreds = c * 100;
    const pieces = [hundreds ? M.bigNum(hundreds) : null, tens || !hundreds ? M.bigNum(tens) : null, u ? M.bigNum(u) : null].filter(Boolean);
    let ans, eq;
    const q = h('span', { class: 'qbox' }, '?');
    if (which === 'n') { ans = n; eq = [q, ' = ', ...join(pieces)]; }
    else if (which === 'd') { ans = tens; eq = [M.bigNum(n), ' = ', ...join([hundreds ? M.bigNum(hundreds) : null, q, u ? M.bigNum(u) : null].filter(Boolean))]; }
    else { ans = u; eq = [M.bigNum(n), ' = ', ...join([hundreds ? M.bigNum(hundreds) : null, M.bigNum(tens), q].filter(Boolean))]; }
    const mat = M.pick(['palets', 'multibase', 'diners']);
    const visual = h('div', null, h('p', { class: 'center bigq eq' }, eq), M.drawMat(mat, n, { small: true }));
    return { type: 'descompon', n, say: 'Quin número falta?', visual, mode: 'num', answer: ans,
      hint: () => { highlight(visual, which === 'u' ? '.g-u' : '.g-d'); return which === 'u' ? 'Mira les unitats soltes.' : which === 'd' ? 'Les desenes: cada paquet val 10.' : 'Ajunta-ho tot: primer les desenes, després les unitats.'; },
      done: () => [M.bigNum(n), ' ', M.duText(n)] };
    function join(arr) { const out = []; arr.forEach((x, i) => { if (i) out.push(' + '); out.push(x); }); return out; }
  };
  G.trenca = lv => {
    const d = M.rand(1, 6), u = M.rand(11, 19), n = d * 10 + u;
    const visual = h('div', { class: 'mat mat-palets' }, h('div', { class: 'grp g-d' }, Array.from({ length: d }, M.MAT.paquet)), h('div', { class: 'grp g-u' }, Array.from({ length: u }, (_, i) => M.MAT.palet(i))));
    return { type: 'trenca', n, say: 'Quants n\'hi ha?', visual, mode: 'num', answer: n,
      hint: () => { highlight(visual, '.g-u'); return 'Hi ha més de 10 palets solts: amb 10 en pots fer un paquet més.'; }, done: () => [M.bigNum(n), ' ', M.duText(n)] };
  };
  G.nom = lv => {
    const n = L[lv].nums();
    const visual = h('p', { class: 'nom-q txt' }, M.nom(n));
    return { type: 'nom', n, say: 'Quin número és?', visual, mode: 'choice', answer: n, choices: choicesNear(n, lv),
      hint: () => 'Llegeix-lo a poc a poc. La primera paraula diu les desenes.', done: () => [M.bigNum(n), ' = ', M.nom(n)] };
  };

  /* ---------- Diners de veritat: monedes d'1 i 2 € i bitllets de 5 a 100 € ----------
     Sense cèntims a 1r de moment (M.EUROS ja els té per quan facin falta). */
  const EUROS_NIVELL = lv => lv <= 1 ? [1, 2, 5, 10] : lv <= 2 ? [1, 2, 5, 10, 20] : lv <= 5 ? [1, 2, 5, 10, 20, 50] : [1, 2, 5, 10, 20, 50, 100];
  G.euros = lv => {
    const n = Math.max(1, L[lv].nums());
    const peces = M.EUROS.reparteixVariat(n * 100, EUROS_NIVELL(lv).filter(v => v <= n).map(v => v * 100));
    const visual = M.EUROS.grup(peces, { label: 'Quants euros hi ha?' });
    return { type: 'euros', n, say: 'Quants euros hi ha?', visual, mode: L[lv].choice ? 'choice' : 'num', answer: n, choices: L[lv].choice ? choicesNear(n, lv) : null,
      hint: () => { highlight(visual, '.g-bitllets'); return 'Comença pels bitllets, del més gran al més petit, i ves sumant. Després afegeix les monedes: la de 2 € val com dues d\'1 €.'; },
      done: () => [M.bigNum(n), ' €'] };
  };

  function makeQuestions(lv, count, mix) {
    const out = [];
    for (let i = 0; i < count; i++) {
      let l = lv;
      if (mix && lv > 1 && i % 3 === 2) l = M.rand(1, lv - 1); // repàs d'un nivell anterior
      L[l].maxN = l >= 6 ? 199 : l === 5 ? 99 : 50;
      let t = wpick(L[l].tipus), tries = 0;
      while (out.length && out[out.length - 1].type === t && tries++ < 5) t = wpick(L[l].tipus); // que no es repeteixi seguit
      const q = G[t](l); q.lv = l;
      out.push(q);
    }
    return out;
  }

  /* ---------- Constructor (per a "Fes aquest número") ---------- */
  function builder(q, submit) {
    let c = 0, d = 0, u = 0;
    const m = M.material(q.mat);
    const stage = h('div', { class: 'stage build-stage' });
    const paint = () => { stage.replaceChildren(c + d + u ? M.drawMat(q.mat, c * 100 + d * 10 + u) : h('p', { class: 'muted txt' }, 'Afegeix ' + m.dd + ' i ' + m.uu + '.')); };
    const btn = (lbl, f, cls = 'btn-soft') => h('button', { class: 'btn ' + cls, type: 'button', onclick: () => { f(); paint(); } }, lbl);
    const rows = [];
    if (q.n >= 100) rows.push(h('div', { class: 'build-row' }, h('span', { class: 'tag tag-c' }, 'C'), btn('−', () => { c = Math.max(0, c - 1); }, 'btn-ghost'), btn('+ centena', () => { c = Math.min(1, c + 1); })));
    rows.push(h('div', { class: 'build-row' }, h('span', { class: 'tag tag-d' }, 'D'), btn('−', () => { d = Math.max(0, d - 1); }, 'btn-ghost'), btn('+ ' + m.d, () => { d = Math.min(9, d + 1); })));
    rows.push(h('div', { class: 'build-row' }, h('span', { class: 'tag tag-u' }, 'U'), btn('−', () => { u = Math.max(0, u - 1); }, 'btn-ghost'), btn('+ ' + m.u, () => { u = Math.min(9, u + 1); })));
    paint();
    return h('div', { class: 'builder' }, stage, rows, h('button', { class: 'btn btn-primary btn-lg wide', type: 'button', onclick: () => submit(c * 100 + d * 10 + u) }, '✓ Ja està'));
  }

  /* ---------- Fes paquets tocant palets ---------- */
  function paquetsWidget(q, submit) {
    let loose = q.n, bundles = 0, sel = new Set();
    const area = h('div', { class: 'paq-area' });
    const say = h('p', { class: 'ex-say txt', 'aria-live': 'polite' }, 'Toca 10 palets.');
    const kp = M.keypad(v => submit(v), { maxLen: 3 });
    const ask = h('div', { class: 'paq-ask', hidden: true }, h('div', { class: 'answer-line' }, kp.display), kp.el);
    function paint() {
      area.replaceChildren(
        h('div', { class: 'grp g-d' }, Array.from({ length: bundles }, M.MAT.paquet)),
        h('div', { class: 'grp g-u loose' }, Array.from({ length: loose }, (_, i) => h('button', { class: 'palet-btn' + (sel.has(i) ? ' on' : ''), type: 'button', 'aria-pressed': String(sel.has(i)), 'aria-label': 'Palet', onclick: () => tap(i) }, M.MAT.palet(i)))));
      if (loose < 10) { say.textContent = 'Ja no pots fer més paquets. Quants n\'hi ha?'; ask.hidden = false; M.activeKeypad = kp; }
    }
    function tap(i) {
      if (sel.has(i)) sel.delete(i); else sel.add(i);
      if (sel.size === 10) { bundles++; loose -= 10; sel = new Set(); paint(); const g = area.querySelector('.g-d'); if (g) M.bounce(g.lastElementChild); M.toast('📦 Un paquet!'); return; }
      say.textContent = sel.size ? sel.size + ' de 10' : 'Toca 10 palets.';
      paint();
    }
    paint();
    M.activeKeypad = null;
    if (loose < 10) M.activeKeypad = kp;
    return h('div', null, say, h('div', { class: 'mat mat-palets' }, area), ask);
  }

  /* ---------- Ronda de pràctica ---------- */
  function ronda(main, lv, { mix = false, back } = {}) {
    const qs = makeQuestions(lv, RONDA, mix);
    let i = 0, ok = 0, ko = 0, firstTry = 0;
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
      const card = h('section', { class: 'card qcard' }, h('h2', { class: 'say txt' }, q.say), q.visual || null);
      box.replaceChildren(card);
      const answerArea = h('div', { class: 'answer' });
      card.append(answerArea, hintBox, fb);
      M.$$('i', dots).forEach((d, k) => d.className = k < i ? 'done' : k === i ? 'cur' : '');

      const submit = v => {
        const right = v === q.answer;
        if (right) {
          recordar(q, tries === 0);
          if (tries === 0) firstTry++;
          ok++;
          lock();
          fb.replaceChildren(h('p', { class: 'good txt' }, M.pick(['Molt bé!', 'Genial!', 'Ben fet!', 'Perfecte!']) + ' 🎉'), h('p', { class: 'done-line' }, q.done()));
          M.bounce(card);
          const nx = h('button', { class: 'btn btn-primary btn-lg wide', type: 'button', onclick: () => { i++; next(); } }, 'Endavant →');
          fb.append(nx); nx.focus();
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
            if (!retried.has(q) && qs.length < total + 2) { retried.add(q); const again = G[q.type](q.lv); again.lv = q.lv; qs.push(again); dots.append(h('i')); }
            fb.replaceChildren(h('p', { class: 'bad txt' }, 'Aquesta costa una mica. La tornarem a provar!'), h('p', { class: 'done-line' }, q.done()));
            const nx = h('button', { class: 'btn btn-primary btn-lg wide', type: 'button', onclick: () => { i++; next(); } }, 'Endavant →');
            fb.append(nx); nx.focus();
          }
        }
      };
      let reset = () => {}, lock = () => {};
      if (q.mode === 'num') {
        const kp = M.keypad(submit, { maxLen: 3 });
        answerArea.append(h('div', { class: 'answer-line' }, kp.display), kp.el);
        reset = () => kp.clear(); lock = () => { kp.disabled = true; answerArea.classList.add('locked'); };
      } else if (q.mode === 'choice' || q.mode === 'pick') {
        const items = q.mode === 'pick' ? q.pick : q.choices.map(v => ({ v, el: M.bigNum(v) }));
        const row = h('div', { class: 'choices' + (q.mode === 'pick' ? ' pick' : '') }, items.map(it => h('button', { class: 'choice', type: 'button', 'aria-label': String(it.v), onclick: e => { const b = e.currentTarget; if (b.disabled) return; if (it.v !== q.answer) b.disabled = true; submit(it.v); } }, it.el)));
        answerArea.append(row);
        lock = () => M.$$('.choice', row).forEach(b => { b.disabled = true; });
      } else if (q.mode === 'du') {
        const sts = [];
        if (q.centenes) sts.push(['c', M.stepper('Centenes', 0, 0, 1, () => {}, { color: '#3d6fd8' })]);
        sts.push(['d', M.stepper('Desenes', 0, 0, 9, () => {}, { color: '#ff8a3d' })]);
        sts.push(['u', M.stepper('Unitats', 0, 0, 9, () => {}, { color: '#22a06b' })]);
        const go = h('button', { class: 'btn btn-primary btn-lg wide', type: 'button', onclick: () => {
          const v = sts.reduce((s, [k, st]) => s + st.getValue() * (k === 'c' ? 100 : k === 'd' ? 10 : 1), 0);
          submit(v);
        } }, '✓ Comprova');
        answerArea.append(h('div', { class: 'du-steps' }, sts.map(x => x[1])), go);
        lock = () => { go.disabled = true; answerArea.classList.add('locked'); };
      } else if (q.build) {
        answerArea.append(builder(q, submit));
        lock = () => answerArea.classList.add('locked');
      } else if (q.paquets) {
        answerArea.append(paquetsWidget(q, submit));
        lock = () => answerArea.classList.add('locked');
        reset = () => { if (M.activeKeypad) M.activeKeypad.clear(); };
      } else if (q.recta) {
        const { a, b, step } = q.recta;
        const r = M.recta(a, b, { step, labels: v => v === a || v === b || (step === 1 && v % 10 === 0 && b - a <= 20), tap: v => {
          if (answerArea.classList.contains('locked')) return;
          r.clear('bad'); r.frogTo(v);
          if (v === q.answer) { r.mark(v, 'good'); r.showLabel(v); }
          else r.mark(v, 'bad');
          submit(v);
        } });
        answerArea.append(r.el);
        q.hint = (orig => () => { r.clear('tenhl'); for (let v = a; v <= b; v += step) if (v % 10 === 0) r.mark(v, 'tenhl'); return orig(); })(q.hint);
        lock = () => answerArea.classList.add('locked');
      }
    }
    async function finish() {
      M.releaseBusy();
      const stars = ko === 0 && firstTry >= total - 1 ? 3 : ko <= 1 ? 2 : 1;
      const c = cd();
      const nv = c.nivells[lv] || (c.nivells[lv] = { rondes: 0, best: 0 });
      nv.rondes++; nv.best = Math.max(nv.best, stars);
      let newLevel = false;
      if (stars >= 2 && !nv.fet) nv.fet = Date.now();
      if (stars >= 2 && lv === c.obert && lv < NIV.length) { c.obert = lv + 1; newLevel = true; }
      M.logSession({ mode: 'practica', nivell: lv, ok, ko, stars });
      const won = M.addStars(stars);
      M.save();
      box.replaceChildren(h('section', { class: 'card center endcard' },
        h('div', { class: 'end-stars', 'aria-label': stars + ' estrelles' }, [1, 2, 3].map(k => h('span', { class: k <= stars ? 'on' : '' }, '★'))),
        h('h2', { class: 'txt' }, stars === 3 ? 'Fantàstic!' : stars === 2 ? 'Molt bé!' : 'Bona feina!'),
        newLevel ? h('p', { class: 'txt new-level' }, '🔓 Nou nivell: ' + NIV[lv].nom) : null,
        h('div', { class: 'row-btns' },
          newLevel ? h('button', { class: 'btn btn-primary', type: 'button', onclick: () => M.go('nivell/' + (lv + 1)) }, 'Endavant! →') : null,
          h('button', { class: 'btn btn-soft', type: 'button', onclick: () => M.go('practica/' + lv + (mix ? '?mix=1' : '') + '&t=' + Date.now()) }, '↺ Una altra'),
          h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => M.go(back) }, 'Prou'))));
      M.$$('i', dots).forEach(d => d.className = 'done');
      if (stars === 3) M.confetti();
      if (won) await M.celebrateSticker(won);
      M.checkTime();
    }
  }

  /* ---------- Joc de memòria: número ↔ material ---------- */
  function memoria(main, lv) {
    const pairs = lv <= 3 ? 3 : 4;
    const nums = new Set();
    while (nums.size < pairs) nums.add(L[lv].nums());
    let cards = [];
    [...nums].forEach(n => { cards.push({ n, k: 'num' }); cards.push({ n, k: 'mat', mat: M.pick(L[lv].mats) }); });
    cards = M.shuffle(cards);
    let open = [], found = 0, misses = 0, lockB = false;
    main.append(M.pageHead('Memòria', { back: 'nivell/' + lv, emoji: '🃏', sub: null }),
      h('p', { class: 'say txt center' }, 'Troba les parelles: el número i el seu dibuix.'));
    const grid = h('div', { class: 'memo memo-' + cards.length });
    cards.forEach(c => {
      const face = c.k === 'num' ? M.bigNum(c.n) : M.drawMat(c.mat, c.n, { label: 'Dibuix' });
      const b = h('button', { class: 'mcard', type: 'button', 'aria-label': 'Carta' }, h('span', { class: 'mback', 'aria-hidden': 'true' }, '❓'), h('span', { class: 'mface' }, face));
      b.addEventListener('click', () => flip(b, c));
      grid.append(b);
    });
    main.append(grid);
    M.busy = true;
    M.onLeave(() => M.releaseBusy());
    async function flip(b, c) {
      if (lockB || b.classList.contains('up')) return;
      b.classList.add('up'); b.setAttribute('aria-label', c.k === 'num' ? 'Número ' + c.n : 'Dibuix');
      open.push([b, c]);
      if (open.length < 2) return;
      lockB = true;
      const [[b1, c1], [b2, c2]] = open; open = [];
      if (c1.n === c2.n && c1.k !== c2.k) {
        b1.classList.add('ok'); b2.classList.add('ok'); found++;
        recordar({ n: c1.n, type: 'memoria' }, true);
        lockB = false;
        if (found === pairs) {
          const stars = misses <= 2 ? 3 : misses <= 5 ? 2 : 1;
          M.logSession({ mode: 'memoria', nivell: lv, ok: pairs, ko: misses, stars });
          const won = M.addStars(stars);
          M.confetti();
          main.append(h('section', { class: 'card center endcard' },
            h('div', { class: 'end-stars', 'aria-label': stars + ' estrelles' }, [1, 2, 3].map(k => h('span', { class: k <= stars ? 'on' : '' }, '★'))),
            h('h2', { class: 'txt' }, 'Totes les parelles!'),
            h('div', { class: 'row-btns' }, h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => M.go('nivell/' + lv) }, 'Prou'))));
          M.releaseBusy();
          if (won) await M.celebrateSticker(won);
          M.checkTime();
        }
      } else {
        misses++;
        await M.sleep(1100);
        b1.classList.remove('up'); b2.classList.remove('up');
        b1.setAttribute('aria-label', 'Carta'); b2.setAttribute('aria-label', 'Carta');
        lockB = false;
      }
    }
  }

  /* ---------- La botiga: paga el preu just amb monedes i bitllets ---------- */
  const COSES = ['🍎', '🍌', '🧃', '🥐', '🍦', '🖍️', '📒', '🧸', '⚽', '🪀', '🎈', '🧩', '🚲', '🛴', '🎒', '🪁', '🎨', '🦖'];
  const BOTIGA = 3; // compres per partida: curt
  function botiga(main, lv) {
    const vals = EUROS_NIVELL(lv);
    const preus = [];
    let guard = 0;
    while (preus.length < BOTIGA && guard++ < 50) { const n = Math.max(1, L[lv].nums()); if (!preus.includes(n) || guard > 40) preus.push(n); }
    let k = 0, errors = 0, encerts = 0;
    main.append(M.pageHead('La botiga', { back: 'nivell/' + lv, emoji: '🛒', sub: null }));
    const dots = h('div', { class: 'dots', 'aria-hidden': 'true' }, preus.map(() => h('i')));
    const box = h('div', { class: 'qbox-wrap' });
    main.append(dots, box);
    M.busy = true;
    M.onLeave(() => M.releaseBusy());
    compra();

    function compra() {
      if (k >= preus.length) return final();
      if (M.checkTime()) return;
      const preu = preus[k], cosa = M.pick(COSES);
      const posat = [];
      let intents = 0;
      M._preu = preu; // per a les proves automàtiques
      M.$$('i', dots).forEach((d, j) => d.className = j < k ? 'done' : j === k ? 'cur' : '');
      const safata = h('div', { class: 'safata', 'aria-live': 'polite' });
      const hint = h('div', { class: 'hint', hidden: true, 'aria-live': 'polite' });
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const cartera = h('div', { class: 'cartera' }, vals.map(v => h('button', { class: 'diner-btn', type: 'button', 'data-v': v, 'aria-label': 'Posa ' + M.EUROS.nomComplet(v * 100), onclick: () => { if (posat.length < 20) { posat.push(v); pinta(); } } }, M.EUROS.dibuix(v * 100))));
      const paga = h('button', { class: 'btn btn-primary btn-lg wide', type: 'button', onclick: comprova }, '💶 Paga');
      const card = h('section', { class: 'card qcard botiga' },
        h('div', { class: 'etiqueta' }, h('span', { class: 'cosa', 'aria-hidden': 'true' }, cosa), h('span', { class: 'preu' }, M.bigNum(preu), h('b', null, ' €'))),
        h('h2', { class: 'say txt' }, 'Paga el preu just.'),
        h('p', { class: 'muted small txt' }, 'Toca els diners per posar-los a la safata. Toca\'ls a la safata per treure\'ls.'),
        safata, h('p', { class: 'cartera-tit small muted txt' }, 'La teva cartera'), cartera, paga, hint, fb);
      box.replaceChildren(card);
      pinta();
      function pinta() {
        const ord = posat.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
        safata.replaceChildren(...(ord.length ? ord.map(({ v, i }) => h('button', { class: 'diner-btn a-safata', type: 'button', 'aria-label': 'Treu ' + M.EUROS.nomComplet(v * 100), onclick: () => { posat.splice(i, 1); pinta(); } }, M.EUROS.dibuix(v * 100)))
          : [h('p', { class: 'muted txt' }, 'La safata és buida.')]));
      }
      function comprova() {
        if (!posat.length) { M.shake(safata); return; }
        const total = posat.reduce((s, v) => s + v, 0);
        if (total === preu) {
          if (intents === 0) encerts++;
          recordar({ n: preu, type: 'botiga' }, intents === 0);
          M.$$('button', card).forEach(b => { b.disabled = true; });
          hint.hidden = true;
          fb.replaceChildren(h('p', { class: 'good txt' }, M.pick(['Pagat!', 'Just!', 'Molt bé!']) + ' 🎉'), h('p', { class: 'done-line' }, M.bigNum(preu), ' €'));
          M.bounce(card);
          const nx = h('button', { class: 'btn btn-primary btn-lg wide', type: 'button', onclick: () => { k++; compra(); } }, k + 1 < preus.length ? 'Una altra compra →' : 'Endavant →');
          fb.append(nx); nx.focus();
          return;
        }
        intents++; errors++;
        if (intents === 1) recordar({ n: preu, type: 'botiga' }, false);
        M.shake(card);
        fb.replaceChildren(h('p', { class: 'bad txt' }, total > preu ? 'Has posat massa diners. Treu-ne algun.' : 'Encara no n\'hi ha prou. Posa-hi més.'));
        hint.hidden = false;
        hint.replaceChildren(h('span', { class: 'hint-ico', 'aria-hidden': 'true' }, '💡'), h('span', { class: 'txt' },
          preu >= 10 ? 'Mira quantes desenes té el preu. Posa primer els bitllets (de 10 €, o de 20 € i 50 €) i després les monedes per a les unitats.'
            : 'Compta els diners de la safata. La moneda de 2 € compta 2 i el bitllet de 5 € compta 5.'));
      }
    }
    async function final() {
      M.$$('i', dots).forEach(d => d.className = 'done');
      const stars = errors === 0 ? 3 : errors <= 2 ? 2 : 1;
      M.logSession({ mode: 'botiga', nivell: lv, ok: encerts, ko: errors, stars });
      const won = M.addStars(stars);
      if (stars === 3) M.confetti();
      box.replaceChildren(h('section', { class: 'card center endcard' },
        h('div', { class: 'end-stars', 'aria-label': stars + ' estrelles' }, [1, 2, 3].map(j => h('span', { class: j <= stars ? 'on' : '' }, '★'))),
        h('h2', { class: 'txt' }, 'Has fet totes les compres!'),
        h('div', { class: 'row-btns' }, h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => M.go('nivell/' + lv) }, 'Prou'))));
      M.releaseBusy();
      if (won) await M.celebrateSticker(won);
      M.checkTime();
    }
  }

  /* ---------- Pantalles ---------- */
  M.routes.inici = function (main) {
    const c = cd();
    main.append(M.pageHead(C.nom, { back: M.BASE + 'matematiques/index.html', emoji: C.e, color: C.color }));
    const p = proposat();
    main.append(h('a', { class: 'card today', href: '#/practica/' + p + '?mix=1' },
      h('span', { class: 'today-e', 'aria-hidden': 'true' }, '▶'),
      h('span', null, h('small', { class: 'muted txt' }, 'Avui et proposo'), h('br'), h('b', { class: 'txt' }, NIV[p - 1].e + ' ' + NIV[p - 1].nom))));
    const path = h('ol', { class: 'path' });
    NIV.forEach(nv => {
      const open = nv.n <= obert(), done = fet(nv.n), best = (c.nivells[nv.n] || {}).best || 0;
      const inner = [h('span', { class: 'pt-e', 'aria-hidden': 'true' }, open ? nv.e : '🔒'),
        h('span', { class: 'pt-txt' }, h('b', { class: 'txt' }, nv.nom), h('small', { class: 'muted txt' }, nv.desc)),
        done ? h('span', { class: 'pt-stars', 'aria-label': best + ' estrelles' }, '★'.repeat(best)) : null];
      path.append(h('li', { class: 'pt' + (open ? '' : ' locked') + (done ? ' done' : '') + (nv.n === p ? ' cur' : '') },
        open ? h('a', { href: '#/nivell/' + nv.n }, inner) : h('span', { 'aria-disabled': 'true' }, inner)));
    });
    main.append(path,
      h('div', { class: 'row-btns' }, h('a', { class: 'btn btn-soft', href: '#/explora' }, '🔍 Explora els números')),
      M.perAdult(h('p', null, 'Set nivells, del 10 al 199. Cada nivell té una explicació amb materials diferents (palets i paquets, bloc multibase, marcs de 10, regletes, àbac, diners, recta i taulell del 100), una pràctica de ' + RONDA + ' preguntes, un joc de memòria i la botiga (pagar el preu just amb monedes d\'1 i 2 € i bitllets de 5 a 100 €).'),
        h('p', null, 'El nivell següent s\'obre quan la pràctica surt bé (2 estrelles o més). També el podeu obrir des de la zona de pares.'),
        h('p', null, 'Si s\'equivoca, surt una pista que explica com pensar-ho, sense dir el resultat, i la pregunta torna a sortir al final.')));
  };

  M.routes.nivell = function (main, [n]) {
    const lv = Math.max(1, Math.min(NIV.length, +n || 1));
    if (lv > obert()) { M.go('inici'); return; }
    const nv = NIV[lv - 1];
    main.append(M.pageHead(nv.nom, { back: 'inici', emoji: nv.e, sub: nv.desc }));
    main.append(h('div', { class: 'big-menu' },
      h('a', { class: 'bm bm-1', href: '#/entén/' + lv }, h('span', { 'aria-hidden': 'true' }, '👀'), h('b', { class: 'txt' }, 'Entén-ho')),
      h('a', { class: 'bm bm-2', href: '#/practica/' + lv }, h('span', { 'aria-hidden': 'true' }, '✏️'), h('b', { class: 'txt' }, 'Practica')),
      h('a', { class: 'bm bm-3', href: '#/joc/' + lv }, h('span', { 'aria-hidden': 'true' }, '🃏'), h('b', { class: 'txt' }, 'Memòria')),
      h('a', { class: 'bm bm-4', href: '#/botiga/' + lv }, h('span', { 'aria-hidden': 'true' }, '🛒'), h('b', { class: 'txt' }, 'La botiga'))));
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
    if (lv > obert()) { M.go('inici'); return; }
    ronda(main, lv, { mix: q.get('mix') === '1', back: q.get('mix') === '1' ? 'inici' : 'nivell/' + lv });
  };
  M.routes.joc = function (main, [n]) {
    const lv = Math.max(1, Math.min(NIV.length, +n || 1));
    if (lv > obert()) { M.go('inici'); return; }
    memoria(main, lv);
  };
  M.routes.botiga = function (main, [n]) {
    const lv = Math.max(1, Math.min(NIV.length, +n || 1));
    if (lv > obert()) { M.go('inici'); return; }
    botiga(main, lv);
  };
  M.routes.explora = function (main) {
    main.append(M.pageHead('Explora', { back: 'inici', emoji: '🔍', sub: null }));
    const max = obert() >= 6 ? 199 : obert() >= 5 ? 99 : obert() >= 4 ? 50 : obert() >= 3 ? 90 : 20;
    main.append(h('section', { class: 'card' }, M.EXPLICA.explorer({ min: 0, max, start: Math.min(max, 23), steps: max >= 100 ? [1, 10, 100] : [1, 10], mats: ['palets', 'multibase', 'marcs', 'regletes', 'abac', 'diners'], text: 'Fes el número que vulguis.' })));
  };

  M.desenes = { makeQuestions, G, L, EUROS_NIVELL };
})(window.M);
