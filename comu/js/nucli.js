/* Aprenem amb jocs 1r · nucli comú a totes les pàgines:
   dades i perfils, estrelles per matèria, àlbum, finestres, teclat, navegació i lletra. */
'use strict';
window.M = {};
(function (M) {
  const KEY = 'aprenen_1r_v1';

  /* ---------- On som (cada pàgina ho diu al <body>) ---------- */
  M.BASE = document.body.dataset.base || './';        // camí fins a l'arrel del portal
  M.MATERIA = document.body.dataset.materia || null;  // 'mat', 'cat'... o res (portal)
  M.CONCEPTE = document.body.dataset.concepte || null;
  M.portal = (hash = '') => M.BASE + 'index.html' + (hash ? '#/' + hash : '');

  /* ---------- Utilitats ---------- */
  M.$ = (s, r = document) => r.querySelector(s);
  M.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  M.h = function (tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sv == null) continue; if (sk.startsWith('--')) e.style.setProperty(sk, sv); else e.style[sk] = sv; } }
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      e.append(c.nodeType ? c : document.createTextNode(c));
    }
    return e;
  };
  M.svg = function (tag, attrs, ...kids) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
    for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
    return e;
  };
  M.rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  M.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  M.shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  M.sleep = ms => new Promise(r => setTimeout(r, ms));
  M.dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  M.reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Noms dels nombres en català (0–199), com es diuen quan comptem */
  const U = ['zero', 'u', 'dos', 'tres', 'quatre', 'cinc', 'sis', 'set', 'vuit', 'nou', 'deu', 'onze', 'dotze', 'tretze', 'catorze', 'quinze', 'setze', 'disset', 'divuit', 'dinou'];
  const D = ['', '', 'vint', 'trenta', 'quaranta', 'cinquanta', 'seixanta', 'setanta', 'vuitanta', 'noranta'];
  M.nom = function (n) {
    if (n < 20) return U[n];
    if (n < 100) { const d = Math.floor(n / 10), u = n % 10; return u === 0 ? D[d] : D[d] + (d === 2 ? '-i-' : '-') + U[u]; }
    if (n === 100) return 'cent';
    if (n < 200) return 'cent ' + M.nom(n - 100);
    return String(n);
  };

  /* ---------- Matèries i conceptes del curs ---------- */
  M.MATERIES = [
    { id: 'mat', nom: 'Matemàtiques', e: '🔢', color: '#5b5bd6', href: 'matematiques/index.html' },
    { id: 'cat', nom: 'Llengua catalana', e: '📖', color: '#e5484d', aviat: true },
    { id: 'med', nom: 'Coneixement del medi', e: '🌱', color: '#22a06b', aviat: true },
    { id: 'cas', nom: 'Lengua castellana', e: '📚', color: '#ff8a3d', aviat: true },
    { id: 'ang', nom: 'Anglès', e: '🌍', color: '#3d9be9', aviat: true }
  ];
  M.materia = id => M.MATERIES.find(m => m.id === id);

  M.AVATARS = ['🦊', '🐼', '🐯', '🐸', '🐵', '🦁', '🐨', '🐰', '🐻', '🐶', '🦄', '🐲', '🐳', '🦉', '🐢', '🦖'];
  M.ADHESIUS = ['🚀', '🦕', '🌋', '🎸', '🏰', '🛸', '🐳', '🌵', '🎡', '🦜', '🧜', '🍕', '🏆', '🪐', '🦓', '🎨', '🐝', '⛵', '🌻', '🧩', '🦒', '🎢', '🐉', '🍦', '🛹', '🦩', '🎻', '🗿', '🐬', '🌍', '🎈', '🦔', '🏝️', '🧸', '🦚', '🎃', '🍄', '🐊', '🔭', '👑'];
  M.ESTRELLES_PER_ADHESIU = 10;
  M.LLETRES = [
    { id: 'pal', nom: 'Lletra de pal', mostra: 'LLETRA DE PAL' },
    { id: 'impremta', nom: "Lletra d'impremta", mostra: "Lletra d'impremta" },
    { id: 'lligada', nom: 'Lletra lligada', mostra: 'Lletra lligada' }
  ];

  /* ---------- Estat i desament (compartit per totes les pàgines del curs) ---------- */
  function blank() { return { v: 1, pin: null, active: null, profiles: [], deleted: {}, cfg: { minuts: 7 } }; }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.profiles)) { s.cfg = Object.assign({ minuts: 7 }, s.cfg || {}); s.deleted = s.deleted || {}; s.profiles.forEach(fix); return s; }
    } catch (e) { /* sense dades */ }
    return blank();
  }
  function fix(p) {
    p.stars = p.stars && typeof p.stars === 'object' ? p.stars : {};
    p.stickers = Array.isArray(p.stickers) ? p.stickers : [];
    p.days = p.days || {}; p.extra = p.extra || {}; p.sessions = Array.isArray(p.sessions) ? p.sessions : [];
    p.conc = p.conc || {}; p.lletra = p.lletra || 'pal';
    return p;
  }
  M.fixProfile = fix;
  M.state = load();
  M.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(M.state)); return true; }
    catch (e) { console.warn('No es pot desar', e); return false; }
  };
  let saveTimer = null;
  M.saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(M.save, 400); };
  // si una altra pestanya del mateix curs desa canvis, els agafem
  addEventListener('storage', e => { if (e.key === KEY) { M.state = load(); M.updateTop(); M.applyLletra(); } });

  M.newProfile = (name, avatar) => fix({
    id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: String(name).trim().slice(0, 20) || 'Jugador',
    avatar: avatar || M.pick(M.AVATARS), lletra: 'pal',
    created: Date.now(), resetAt: 0, nameAt: 0
  });
  M.me = () => M.state.profiles.find(p => p.id === M.state.active) || null;

  /* ---------- Combinar el progrés del mateix infant de dos aparells (codi o núvol) ----------
     De cada dada numèrica es queda el valor més gran (encerts, estrelles, minuts, dates...),
     i les llistes s'ajunten. Si en un aparell s'ha esborrat el progrés més tard (resetAt), mana aquell. */
  function deepMax(cur, inc) {
    for (const [k, v] of Object.entries(inc || {})) {
      const c = cur[k];
      if (typeof v === 'number' && typeof c === 'number') cur[k] = Math.max(c, v);
      else if (v && typeof v === 'object' && !Array.isArray(v) && c && typeof c === 'object' && !Array.isArray(c)) deepMax(c, v);
      else if (c == null) cur[k] = JSON.parse(JSON.stringify(v));
    }
  }
  M.mergeProfile = function (cur, inc) {
    if ((inc.resetAt || 0) > (cur.resetAt || 0)) {
      ['stars', 'stickers', 'days', 'extra', 'sessions', 'conc'].forEach(k => { cur[k] = JSON.parse(JSON.stringify(inc[k])); });
      cur.resetAt = inc.resetAt;
    } else if ((inc.resetAt || 0) === (cur.resetAt || 0)) {
      deepMax(cur.stars, inc.stars); deepMax(cur.days, inc.days); deepMax(cur.extra, inc.extra); deepMax(cur.conc, inc.conc);
      cur.stickers = [...new Set([...cur.stickers, ...(inc.stickers || [])])];
      const seen = new Set(cur.sessions.map(x => x.d + (x.mode || '')));
      (inc.sessions || []).forEach(x => { if (!seen.has(x.d + (x.mode || ''))) cur.sessions.push(x); });
      cur.sessions.sort((a, b) => a.d - b.d);
      if (cur.sessions.length > 200) cur.sessions.splice(0, cur.sessions.length - 200);
    } // si l'altre té un resetAt més antic, el que porta ja no compta
    if ((inc.nameAt || 0) > (cur.nameAt || 0)) { cur.name = inc.name; cur.avatar = inc.avatar; cur.lletra = inc.lletra; cur.nameAt = inc.nameAt; }
  };

  /* Dades d'un concepte (p. ex. 'desenes') del perfil actiu */
  M.conc = function (id = M.CONCEPTE, p = M.me()) {
    if (!p) return null;
    return p.conc[id] || (p.conc[id] = { nivells: {}, obert: 1, nums: {}, tipus: {} });
  };

  /* ---------- Estrelles (per matèria) i àlbum (per perfil) ---------- */
  M.totalStars = (p = M.me()) => p ? Object.values(p.stars).reduce((s, x) => s + (x || 0), 0) : 0;
  M.stars = (mat = M.MATERIA, p = M.me()) => p ? (mat ? (p.stars[mat] || 0) : M.totalStars(p)) : 0;
  M.addStars = function (n, mat = M.MATERIA) {
    const p = M.me(); if (!p || !n || !mat) return null;
    const before = Math.floor(M.totalStars(p) / M.ESTRELLES_PER_ADHESIU);
    p.stars[mat] = (p.stars[mat] || 0) + n;
    const after = Math.floor(M.totalStars(p) / M.ESTRELLES_PER_ADHESIU);
    let won = null;
    for (let i = before; i < after && p.stickers.length < M.ADHESIUS.length; i++) {
      const next = M.ADHESIUS.find(s => !p.stickers.includes(s));
      if (next) { p.stickers.push(next); won = next; p.newSticker = next; }
    }
    M.save(); M.updateTop();
    return won;
  };
  M.logSession = function (data) {
    const p = M.me(); if (!p) return;
    p.sessions.push(Object.assign({ d: Date.now(), mat: M.MATERIA, conc: M.CONCEPTE }, data));
    if (p.sessions.length > 200) p.sessions.splice(0, p.sessions.length - 200);
    M.save();
  };

  /* ---------- Tipus de lletra de l'infant ---------- */
  M.applyLletra = function () {
    const p = M.me();
    document.documentElement.dataset.lletra = p ? p.lletra : 'pal';
  };

  /* ---------- Finestres (<dialog> natiu), avisos i celebracions ---------- */
  M.modal = function (content, { buttons = [{ label: "D'acord", value: true, primary: true }], dismiss = true, cls = '' } = {}) {
    return new Promise(res => {
      let result = null;
      const dlg = M.h('dialog', { class: 'modal ' + cls, closedby: dismiss ? 'any' : 'none' });
      const pick = v => { result = v; dlg.close(); };
      dlg.append(M.h('form', { method: 'dialog' },
        content,
        buttons.length ? M.h('div', { class: 'modal-btns' }, buttons.map(b =>
          M.h('button', { class: 'btn ' + (b.primary ? 'btn-primary' : b.danger ? 'btn-danger' : 'btn-ghost'), type: b.primary ? 'submit' : 'button',
            onclick: () => pick(b.value !== undefined ? b.value : b.label) }, b.label))) : null));
      const title = dlg.querySelector('h1, h2, h3');
      if (title) { title.id = title.id || 'dlg-' + Date.now().toString(36); dlg.setAttribute('aria-labelledby', title.id); }
      const f = dlg.querySelector('input') || dlg.querySelector('.btn-primary') || dlg.querySelector('button'); if (f) f.autofocus = true;
      if (!dismiss) dlg.addEventListener('cancel', e => e.preventDefault());
      else if (!('closedBy' in HTMLDialogElement.prototype)) {
        // Safari encara no entén closedby="any": tanquem en tocar fora de la finestra
        const outside = e => { const r = dlg.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
        let pressedOutside = false;
        dlg.addEventListener('pointerdown', e => { pressedOutside = outside(e); });
        dlg.addEventListener('pointerup', e => { if (pressedOutside && outside(e)) dlg.close(); });
      }
      dlg.addEventListener('close', () => { dlg.remove(); res(result); });
      dlg.closeWith = pick;
      document.body.append(dlg);
      dlg.showModal();
    });
  };
  M.confirm = (msg, ok = 'Sí', ko = 'No', danger = false) => M.modal(M.h('p', { class: 'modal-text' }, msg), {
    buttons: [{ label: ko, value: false }, { label: ok, value: true, primary: !danger, danger }]
  });
  M.toast = function (msg, ms = 2200) {
    const t = M.h('div', { class: 'toast', role: 'status' }, msg);
    document.body.append(t);
    requestAnimationFrame(() => t.classList.add('in'));
    setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, ms);
  };
  M.confetti = function (n = 40) {
    if (M.reduced()) return;
    const colors = ['#ff6b6b', '#ffc93c', '#2fb67c', '#5b5bd6', '#3d9be9', '#ec5f9e'];
    const wrap = M.h('div', { class: 'confetti', 'aria-hidden': 'true' });
    for (let i = 0; i < n; i++) {
      wrap.append(M.h('i', { style: {
        left: Math.random() * 100 + '%', background: M.pick(colors),
        animationDelay: Math.random() * 0.4 + 's', animationDuration: 1.2 + Math.random() * 1.2 + 's',
        rotate: M.rand(0, 360) + 'deg'
      } }));
    }
    document.body.append(wrap);
    setTimeout(() => wrap.remove(), 3000);
  };
  M.bounce = el => { if (!el) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
  M.shake = el => { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };

  /* Celebració en guanyar un adhesiu nou */
  M.celebrateSticker = async function (s) {
    if (!s) return;
    M.confetti(60);
    await M.modal(M.h('div', { class: 'center' },
      M.h('h2', { class: 'txt' }, 'Adhesiu nou!'),
      M.h('div', { class: 'big-sticker', 'aria-hidden': 'true' }, s),
      M.h('p', { class: 'txt' }, "Ja és al teu àlbum.")), { buttons: [{ label: 'Visca! 🎉', value: true, primary: true }] });
  };

  /* ---------- Teclat numèric gran ---------- */
  M.keypad = function (onSubmit, { maxLen = 3 } = {}) {
    let val = '';
    const display = M.h('output', { class: 'kp-display empty', 'aria-live': 'polite' }, '?');
    const api = {
      display,
      get value() { return val; },
      set(v) { val = String(v); paint(); },
      clear() { val = ''; paint(); },
      disabled: false
    };
    function paint() { display.textContent = val === '' ? '?' : val; display.classList.toggle('empty', val === ''); }
    function press(k) {
      if (api.disabled) return;
      if (k === 'del') val = val.slice(0, -1);
      else if (k === 'ok') { if (val !== '') onSubmit(parseInt(val, 10)); return; }
      else if (val.length < maxLen) val = (val === '0' ? '' : val) + k;
      paint();
    }
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
    api.el = M.h('div', { class: 'keypad' }, keys.map(k => M.h('button', {
      class: 'kp-key' + (k === 'ok' ? ' kp-ok' : k === 'del' ? ' kp-del' : ''), type: 'button',
      'aria-label': k === 'del' ? 'Esborra' : k === 'ok' ? 'Comprova' : k,
      onclick: () => press(k)
    }, k === 'del' ? '⌫' : k === 'ok' ? '✓' : k)));
    api.press = press;
    M.activeKeypad = api;
    return api;
  };
  addEventListener('keydown', e => {
    const kp = M.activeKeypad;
    if (!kp || !kp.el.isConnected || document.querySelector('dialog[open]')) return;
    const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    if (/^[0-9]$/.test(e.key)) { kp.press(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { kp.press('del'); e.preventDefault(); }
    else if (e.key === 'Enter') { kp.press('ok'); e.preventDefault(); }
  });

  /* Comptador gran − n + */
  M.stepper = function (label, value, min, max, onChange, { color } = {}) {
    let v = value;
    const out = M.h('output', { class: 'st-val' }, String(v));
    const set = nv => { nv = Math.max(min, Math.min(max, nv)); if (nv === v) return; v = nv; out.textContent = v; M.bounce(out); onChange(v); };
    const el = M.h('div', { class: 'stepper', style: color ? { '--c': color } : null },
      M.h('span', { class: 'st-label txt' }, label),
      M.h('div', { class: 'st-row' },
        M.h('button', { class: 'st-btn', type: 'button', 'aria-label': 'Menys ' + label, onclick: () => set(v - 1) }, '−'),
        out,
        M.h('button', { class: 'st-btn', type: 'button', 'aria-label': 'Més ' + label, onclick: () => set(v + 1) }, '+')));
    el.setValue = nv => { v = nv; out.textContent = v; };
    el.getValue = () => v;
    return el;
  };

  /* Explicació plegable per a l'adult que acompanya (l'infant no ha de llegir-la) */
  M.perAdult = (...kids) => M.h('details', { class: 'adult' }, M.h('summary', null, "👪 Per a l'adult"), M.h('div', { class: 'adult-body' }, kids));

  /* ---------- Navegació dins de cada pàgina (hash) ---------- */
  M.routes = {};
  M.route = '';
  M.publicRoutes = ['perfils', 'pares'];
  let cleanups = [];
  M.onLeave = fn => cleanups.push(fn);
  M.go = path => { const h = '#/' + path; if (location.hash === h) render(); else location.hash = h; };
  function render() {
    cleanups.forEach(f => { try { f(); } catch (e) { console.error(e); } });
    cleanups = [];
    M.activeKeypad = null;
    const raw = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    const [path, q] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    let name = parts[0] || 'inici';
    if (!M.me() && !M.publicRoutes.includes(name)) {
      if (!M.routes.perfils) { location.replace(M.portal('perfils')); return; }
      name = 'perfils';
    }
    const fn = M.routes[name] || M.routes.inici;
    const main = M.$('#app');
    main.replaceChildren();
    main.className = 'route-' + name;
    M.route = name;
    document.body.dataset.route = name;
    M.applyLletra();
    window.scrollTo(0, 0);
    try { fn(main, parts.slice(1), new URLSearchParams(q || '')); }
    catch (e) { console.error(e); main.append(M.h('div', { class: 'card' }, 'Vaja, alguna cosa ha fallat. ', M.h('a', { href: '#/inici' }, "Torna a l'inici"))); }
    M.updateTop();
    M.$$('.nav-btn').forEach(b => b.classList.toggle('on', b.dataset.nav === name));
    if (M.afterRender) M.afterRender(name);
  }
  addEventListener('hashchange', render);
  M.start = render;

  /* ---------- Barra de dalt (igual a totes les pàgines) ---------- */
  M.updateTop = function () {
    const p = M.me();
    const who = M.$('#who'); const st = M.$('#topStars');
    if (!who) return;
    if (p) { who.replaceChildren(M.h('span', { class: 'who-av' }, p.avatar), M.h('span', { class: 'who-name' }, p.name)); }
    else who.replaceChildren();
    if (st) st.textContent = M.stars();
  };
  const who = M.$('#who');
  if (who) who.addEventListener('click', () => { location.href = M.portal('perfils'); });

  /* Capçalera de pantalla */
  M.pageHead = function (title, { back, sub, emoji, color } = {}) {
    const backBtn = back == null ? null : typeof back === 'string' && back.includes('.html')
      ? M.h('a', { class: 'back', href: back, 'aria-label': 'Enrere' }, '←')
      : M.h('button', { class: 'back', type: 'button', 'aria-label': 'Enrere', onclick: () => M.go(back) }, '←');
    return M.h('div', { class: 'page-head', style: color ? { '--c': color } : null },
      backBtn,
      M.h('div', { class: 'ph-txt' },
        M.h('h1', { class: 'txt' }, emoji ? M.h('span', { class: 'ph-emoji', 'aria-hidden': 'true' }, emoji) : null, title),
        sub ? M.h('p', { class: 'txt' }, sub) : null));
  };

  /* Mode sense connexió (un sol service worker per a tot el portal) */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    addEventListener('load', () => navigator.serviceWorker.register(M.BASE + 'sw.js').catch(() => {}));
  }
})(window.M);
