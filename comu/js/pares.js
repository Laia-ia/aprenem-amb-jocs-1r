/* Aprenen amb jocs 1er · zona de pares (part comuna).
   Aquesta part no cal tocar-la quan s'afegeix un tema nou: cada tema porta el seu propi mòdul
   (per exemple matematiques/desenes/pares.js) i el declara al catàleg (comu/js/cataleg.js, camp "pares").
   El mòdul es registra amb M.registraPares({ id, resum(p), detall(p) }). */
'use strict';
(function (M) {
  const { h } = M;
  let unlocked = false;

  /* ---------- Registre de mòduls de cada tema ---------- */
  const MODULS = {};
  M.registraPares = mod => { MODULS[mod.id] = mod; };
  let loading = null;
  function carregaModuls() {
    if (loading) return loading;
    loading = Promise.all(M.CONCEPTES.filter(c => c.pares).map(c => new Promise(res => {
      const s = document.createElement('script');
      s.src = M.BASE + c.pares; s.onload = res; s.onerror = () => { console.warn('No es pot carregar', c.pares); res(); };
      document.head.append(s);
    })));
    return loading;
  }

  /* Eines per als mòduls */
  M.PARES = {
    fmtMin: s => { const m = Math.round(s / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; },
    kpi: (ico, val, lbl) => h('div', { class: 'kpi' }, h('span', { class: 'kpi-ico', 'aria-hidden': 'true' }, ico), h('b', null, val), h('small', null, lbl)),
    pct: (ok, ko) => ok + ko ? Math.round(100 * ok / (ok + ko)) + '%' : '—',
    sessions: (p, f) => p.sessions.filter(f),
    barra: (frac, lbl) => h('progress', { class: 'bar-prog', max: 100, value: Math.round(Math.max(0, Math.min(1, frac)) * 100), 'aria-label': lbl })
  };
  const P = M.PARES;

  /* ---------- Entrada ---------- */
  M.routes.pares = function (main) {
    M.onLeave(() => { unlocked = false; });
    main.classList.add('adult-ui'); // la zona de pares sempre amb lletra normal
    main.append(M.pageHead('Zona de pares', { back: M.me() ? 'inici' : 'perfils', emoji: '👪', sub: 'Progrés, temps de joc, perfils i còpia de seguretat.' }));
    const area = h('div', { class: 'adult-ui' });
    main.append(area);
    if (unlocked) return carregaModuls().then(() => dashboard(area));
    if (!M.state.pin) {
      let first = null;
      const step1 = () => area.replaceChildren(M.pinPad('Crea un PIN de la família', 'Quatre xifres que els infants no sàpiguen. També serveix per afegir minuts.', v => { first = v; step2(); }));
      const step2 = () => area.replaceChildren(M.pinPad('Repeteix el PIN', null, (v, dots) => {
        if (v === first) { M.state.pin = v; M.save(); unlocked = true; M.toast('PIN desat'); carregaModuls().then(() => { area.replaceChildren(); dashboard(area); }); }
        else { M.shake(dots); M.toast('No coincideix. Torna-hi.'); setTimeout(step1, 700); }
      }));
      step1();
    } else {
      area.append(M.pinPad('Escriu el PIN', null, (v, dots) => {
        if (v === M.state.pin) { unlocked = true; carregaModuls().then(() => { area.replaceChildren(); dashboard(area); }); }
        else { M.shake(dots); M.toast('PIN incorrecte'); }
      }), h('button', { class: 'linkish center-block', type: 'button', onclick: forgot }, 'He oblidat el PIN'));
    }
    async function forgot() {
      const a = M.rand(13, 39), b = M.rand(12, 29);
      const inp = h('input', { type: 'number', inputmode: 'numeric', class: 'input', 'aria-label': 'Resultat' });
      const r = await M.modal(h('div', { class: 'adult-ui' }, h('h2', null, 'Comprovació per a adults'), h('p', null, `Quant fa ${a} × ${b}?`), inp, h('p', { class: 'muted small' }, 'Si l’encertes, podràs crear un PIN nou.')),
        { buttons: [{ label: 'Cancel·la', value: false }, { label: 'Comprova', value: true, primary: true }] });
      if (r && +inp.value === a * b) { M.state.pin = null; M.save(); M.toast('Crea un PIN nou'); M.go('pares?' + Date.now()); }
      else if (r) M.toast('No és correcte');
    }
  };

  /* ---------- Tauler ---------- */
  function dashboard(area) {
    let pid = (M.me() || M.state.profiles[0] || {}).id;
    const chooser = h('div', { class: 'chips', role: 'group', 'aria-label': 'Infant' });
    const content = h('div');
    area.append(tempsConfig(), chooser, content, gestio(), copia(), seguretat(),
      h('p', { class: 'muted small center' }, 'Versió ' + self.VERSIO.numero + ' · ' + self.VERSIO.data));
    function paintChooser() {
      chooser.replaceChildren(...M.state.profiles.map(p => h('button', { class: 'chip' + (p.id === pid ? ' on' : ''), type: 'button', 'aria-pressed': String(p.id === pid), onclick: () => { pid = p.id; paintChooser(); paint(); } }, p.avatar + ' ' + p.name)));
    }
    function paint() {
      const p = M.state.profiles.find(x => x.id === pid);
      if (!p) { content.replaceChildren(h('div', { class: 'card' }, h('p', null, 'Encara no hi ha cap perfil. Crea’n un a sota.'))); return; }
      content.replaceChildren(infant(p, paint));
    }
    paintChooser(); paint();
    area.refresh = () => { if (!M.state.profiles.find(x => x.id === pid)) pid = (M.state.profiles[0] || {}).id; paintChooser(); paint(); };
    M._dash = area;
  }

  /* ---------- Temps de joc ---------- */
  function tempsConfig() {
    const opts = [5, 7, 10, 15, 0];
    const card = h('section', { class: 'card' }, h('h3', null, '⏱ Temps de joc cada dia'),
      h('p', { class: 'muted small' }, 'Quan s’acaba, surt “Prou per avui!”. Si cal, des d’aquella pantalla podeu afegir ' + M.EXTRA_MIN + ' minuts amb el PIN.'));
    const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Minuts per dia' });
    const paint = () => chips.replaceChildren(...opts.map(m => h('button', { class: 'chip' + (M.state.cfg.minuts === m ? ' on' : ''), type: 'button', 'aria-pressed': String(M.state.cfg.minuts === m),
      onclick: () => { M.state.cfg.minuts = m; M.save(); paint(); if (M._dash) M._dash.refresh(); } }, m ? m + ' min' : 'Sense límit')));
    paint();
    card.append(chips);
    return card;
  }

  /* ---------- Fitxa de l'infant: avui, general per matèria i cada tema ---------- */
  function infant(p, repaint) {
    const wrap = h('div');
    const today = M.dayKey();
    const used = M.usedSecs(p), lim = M.limitSecs(p);
    wrap.append(h('section', { class: 'card' },
      h('div', { class: 'row-between' }, h('h3', null, 'Avui'), h('span', { class: 'muted small' }, lim === Infinity ? 'Sense límit' : P.fmtMin(used) + ' de ' + P.fmtMin(lim))),
      lim === Infinity ? null : P.barra(used / lim, 'Temps d’avui'),
      lim === Infinity ? null : h('div', { class: 'row-btns' }, h('button', { class: 'btn btn-soft btn-sm', type: 'button', onclick: () => { M.addExtra(p); M.toast('+' + M.EXTRA_MIN + ' minuts per a ' + p.name); repaint(); } }, '+' + M.EXTRA_MIN + ' minuts avui'),
        (p.extra[today] || 0) ? h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => { delete p.extra[today]; M.save(); repaint(); } }, 'Treu els minuts extra') : null)));
    // una secció per matèria activa
    M.MATERIES.filter(m => !m.aviat).forEach(m => wrap.append(materia(p, m)));
    wrap.append(dies(p));
    return wrap;
  }

  /* Progrés general d'una matèria + un bloc plegable per a cada tema (el pinta el mòdul del tema) */
  function materia(p, m) {
    const ss = p.sessions.filter(s => s.mat === m.id);
    const recent = ss.filter(s => Date.now() - s.d < 30 * 86400000);
    const ok = recent.reduce((a, s) => a + (s.ok || 0), 0), ko = recent.reduce((a, s) => a + (s.ko || 0), 0);
    const temes = M.conceptesDe(m.id).filter(c => !c.aviat);
    const resums = temes.map(c => ({ c, r: MODULS[c.id] ? MODULS[c.id].resum(p) : null }));
    const amb = resums.filter(x => x.r);
    const general = amb.length ? amb.reduce((a, x) => a + x.r.pct, 0) / amb.length : 0;
    const sec = h('section', { class: 'card materia-card', style: { '--c': m.color } },
      h('h3', null, m.e + ' ' + m.nom + ' · progrés general'),
      P.barra(general, 'Progrés general de ' + m.nom),
      h('div', { class: 'kpis' },
        P.kpi('📈', Math.round(general * 100) + '%', 'de tots els temes'),
        P.kpi('★', String(p.stars[m.id] || 0), 'estrelles'),
        P.kpi('🎯', P.pct(ok, ko), 'encerts (30 dies)'),
        P.kpi('🧩', String(ss.length), 'activitats fetes')));
    temes.forEach(c => {
      const mod = MODULS[c.id];
      const r = mod ? mod.resum(p) : null;
      const det = h('details', { class: 'tema' },
        h('summary', null, h('span', { 'aria-hidden': 'true' }, c.e), ' ', h('b', null, c.nom), h('span', { class: 'muted small tema-res' }, r ? r.linia : '')),
        h('div', { class: 'tema-body' }));
      det.addEventListener('toggle', () => {
        const body = det.querySelector('.tema-body');
        if (det.open && !body.childElementCount) body.append(mod ? mod.detall(p) : h('p', { class: 'muted' }, 'Aquest tema encara no té informe.'));
      });
      sec.append(det);
    });
    return sec;
  }

  /* Minuts dels darrers 14 dies */
  function dies(p) {
    const now = Date.now(), days = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(now - i * 86400000); days.push({ k: M.dayKey(d), lbl: ['dg', 'dl', 'dt', 'dc', 'dj', 'dv', 'ds'][d.getDay()], s: p.days[M.dayKey(d)] || 0 }); }
    const maxS = Math.max(300, ...days.map(d => d.s));
    return h('section', { class: 'card' }, h('h3', null, 'Minuts de joc (14 dies)'),
      h('div', { class: 'bars' }, days.map(d => h('div', { class: 'bar', title: d.k + ': ' + P.fmtMin(d.s) },
        h('i', { style: { blockSize: Math.max(2, 100 * d.s / maxS) + '%' } }), h('small', null, d.lbl)))));
  }

  /* ---------- Perfils ---------- */
  function gestio() {
    const card = h('section', { class: 'card' });
    function paint() {
      card.replaceChildren(h('h3', null, 'Perfils'));
      M.state.profiles.forEach(p => card.append(h('div', { class: 'prof-row' },
        h('span', { class: 'pl-av sm', 'aria-hidden': 'true' }, p.avatar),
        h('span', { class: 'prof-name' }, h('b', null, p.name), h('small', { class: 'muted' }, ' · ' + (M.LLETRES.find(l => l.id === p.lletra) || {}).nom)),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: async () => { if (await M.editProfile(p)) { M.save(); M.updateTop(); M.applyLletra(); paint(); M._dash.refresh(); } } }, 'Edita'),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => accions(p) }, '⋯'))));
      card.append(h('button', { class: 'btn btn-soft wide', type: 'button', onclick: async () => {
        const p = M.newProfile('', M.pick(M.AVATARS));
        if (await M.editProfile(p, true)) { M.state.profiles.push(p); if (!M.state.active) M.state.active = p.id; M.save(); paint(); M._dash.refresh(); }
      } }, '＋ Afegeix un infant'));
    }
    async function accions(p) {
      const extra = Object.values(MODULS).filter(m => m.accions).flatMap(m => m.accions(p));
      const r = await M.modal(h('div', { class: 'adult-ui' }, h('h2', null, p.avatar + ' ' + p.name), h('p', { class: 'muted' }, 'Què vols fer?')), {
        buttons: [...extra.map(a => ({ label: a.label, value: a })), { label: 'Esborra el progrés', value: 'reset' }, { label: 'Elimina el perfil', value: 'del', danger: true }, { label: 'Tanca', value: null }]
      });
      if (r && typeof r === 'object') { await r.run(); M.save(); M._dash.refresh(); return; }
      if (r === 'reset' && await M.confirm('Segur que vols esborrar tot el progrés de ' + p.name + '?', 'Esborra', 'Cancel·la', true)) {
        Object.assign(p, { stars: {}, stickers: [], days: {}, extra: {}, sessions: [], conc: {}, newSticker: null, resetAt: Date.now() });
        M.save(); M._dash.refresh(); M.toast('Progrés esborrat');
      }
      if (r === 'del' && await M.confirm('Segur que vols eliminar el perfil de ' + p.name + '? No es pot desfer.', 'Elimina', 'Cancel·la', true)) {
        M.state.profiles = M.state.profiles.filter(x => x.id !== p.id);
        M.state.deleted[p.id] = Date.now();
        if (M.state.active === p.id) M.state.active = M.state.profiles[0] ? M.state.profiles[0].id : null;
        M.save(); paint(); M._dash.refresh(); M.updateTop();
      }
    }
    paint();
    return card;
  }

  /* ---------- Còpia entre aparells (codi) ---------- */
  const toB64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const fromB64 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  async function encode(profiles) {
    const bytes = new TextEncoder().encode(JSON.stringify({ app: 'aprenen-1r', v: 1, at: Date.now(), profiles }));
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return 'A1R-' + toB64(new Uint8Array(await new Response(stream).arrayBuffer()));
  }
  async function decode(code) {
    code = String(code).replace(/\s+/g, '');
    if (!code.startsWith('A1R-')) throw new Error('Aquest codi no és d’Aprenen amb jocs 1er.');
    const stream = new Blob([fromB64(code.slice(4))]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    const data = JSON.parse(new TextDecoder().decode(await new Response(stream).arrayBuffer()));
    if (!data || data.app !== 'aprenen-1r' || !Array.isArray(data.profiles)) throw new Error('El codi no té dades vàlides.');
    return data.profiles;
  }
  /* Combina el progrés del mateix infant de dos aparells: es queda amb el màxim o el més recent de cada cosa */
  function merge(cur, inc) {
    if ((inc.resetAt || 0) > (cur.resetAt || 0)) { const keep = { id: cur.id }; Object.assign(cur, inc, keep); return; }
    for (const [k, v] of Object.entries(inc.stars || {})) cur.stars[k] = Math.max(cur.stars[k] || 0, v);
    cur.stickers = [...new Set([...cur.stickers, ...(inc.stickers || [])])];
    for (const [d, s] of Object.entries(inc.days || {})) cur.days[d] = Math.max(cur.days[d] || 0, s);
    for (const [d, s] of Object.entries(inc.extra || {})) cur.extra[d] = Math.max(cur.extra[d] || 0, s);
    const seen = new Set(cur.sessions.map(s => s.d + (s.mode || '')));
    (inc.sessions || []).forEach(s => { if (!seen.has(s.d + (s.mode || ''))) cur.sessions.push(s); });
    cur.sessions.sort((a, b) => a.d - b.d);
    for (const [id, c] of Object.entries(inc.conc || {})) {
      const mod = MODULS[id];
      if (!cur.conc[id]) cur.conc[id] = c;
      else if (mod && mod.merge) mod.merge(cur.conc[id], c);
    }
    if ((inc.nameAt || 0) > (cur.nameAt || 0)) { cur.name = inc.name; cur.avatar = inc.avatar; cur.lletra = inc.lletra; cur.nameAt = inc.nameAt; }
  }
  function copia() {
    const out = h('textarea', { class: 'input code', rows: 3, readonly: true, 'aria-label': 'Codi per copiar' });
    const inp = h('textarea', { class: 'input code', rows: 3, placeholder: 'Enganxa aquí el codi de l’altre aparell', 'aria-label': 'Codi per importar' });
    return h('section', { class: 'card' }, h('h3', null, '📲 Passar el progrés a un altre aparell'),
      h('p', { class: 'muted small' }, 'Tot es guarda en aquest navegador. Genereu un codi aquí i enganxeu-lo a l’altre aparell. Si l’infant ja hi existeix, el progrés es combina.'),
      h('button', { class: 'btn btn-soft', type: 'button', onclick: async () => {
        out.value = await encode(M.state.profiles);
        try { await navigator.clipboard.writeText(out.value); M.toast('Codi copiat'); } catch (e) { out.select(); }
      } }, 'Genera i copia el codi'), out,
      h('button', { class: 'btn btn-ghost', type: 'button', onclick: async () => {
        try {
          await carregaModuls();
          const list = await decode(inp.value);
          const msgs = [];
          list.forEach(raw => {
            const p = M.fixProfile(Object.assign(M.newProfile(raw.name, raw.avatar), raw));
            if (M.state.deleted[p.id]) p.id = M.newProfile('x').id;
            const cur = M.state.profiles.find(x => x.id === p.id);
            if (cur) { merge(cur, p); msgs.push(cur.name + ': progrés combinat'); } else { M.state.profiles.push(p); msgs.push(p.name + ': afegit'); }
          });
          if (!M.state.active && M.state.profiles.length) M.state.active = M.state.profiles[0].id;
          M.save(); inp.value = ''; M._dash.refresh(); M.modal(h('div', { class: 'adult-ui' }, h('h2', null, 'Fet!'), h('ul', null, msgs.map(m => h('li', null, m)))));
        } catch (e) { M.toast(e.message || 'Codi no vàlid', 3500); }
      } }, 'Importa el codi'), inp);
  }

  /* ---------- PIN ---------- */
  function seguretat() {
    return h('section', { class: 'card' }, h('h3', null, '🔒 PIN'),
      h('button', { class: 'btn btn-ghost', type: 'button', onclick: async () => {
        if (await M.confirm('Vols canviar el PIN de la família?', 'Canvia', 'Cancel·la')) { M.state.pin = null; M.save(); unlocked = false; M.go('pares?' + Date.now()); }
      } }, 'Canvia el PIN'));
  }
})(window.M);
