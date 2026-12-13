/* Aprenen amb jocs 1er · PIN de la família i límit de temps diari ("Prou per avui!") */
'use strict';
(function (M) {
  const { h } = M;

  /* ---------- Teclat de PIN (4 xifres) ---------- */
  M.pinPad = function (title, sub, onDone) {
    let val = '';
    const dots = h('div', { class: 'pin-dots', 'aria-hidden': 'true' }, [0, 1, 2, 3].map(() => h('i')));
    const live = h('span', { class: 'visually-hidden', 'aria-live': 'polite' });
    const paint = () => { M.$$('i', dots).forEach((d, i) => d.classList.toggle('on', i < val.length)); live.textContent = val.length + ' de 4'; };
    const press = k => {
      if (k === 'del') val = val.slice(0, -1);
      else if (val.length < 4) val += k;
      paint();
      if (val.length === 4) { const v = val; setTimeout(() => { val = ''; paint(); onDone(v, dots); }, 150); }
    };
    const pad = h('div', { class: 'keypad pin' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map(k => k === '' ? h('span') :
      h('button', { class: 'kp-key' + (k === 'del' ? ' kp-del' : ''), type: 'button', 'aria-label': k === 'del' ? 'Esborra' : k, onclick: () => press(k) }, k === 'del' ? '⌫' : k)));
    const box = h('div', { class: 'pin-card center adult-ui' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null, dots, live, pad);
    const onKey = e => {
      if (!pad.isConnected) { removeEventListener('keydown', onKey); return; }
      const open = document.querySelector('dialog[open]');
      if (open && !open.contains(pad)) return; // hi ha una altra finestra oberta
      const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
      if (/^[0-9]$/.test(e.key)) { press(e.key); e.preventDefault(); } else if (e.key === 'Backspace') { press('del'); e.preventDefault(); }
    };
    addEventListener('keydown', onKey);
    return box;
  };

  /* Demana el PIN en una finestra. Si encara no n'hi ha, el fa crear. Torna true si és correcte. */
  M.askPin = function (title = 'PIN de la família') {
    return new Promise(res => {
      let ok = false;
      const area = h('div');
      const done = v => { ok = v; const d = area.closest('dialog'); if (d) d.close(); };
      if (!M.state.pin) {
        let first = null;
        const step1 = () => area.replaceChildren(M.pinPad('Crea un PIN de la família', 'Quatre xifres que els infants no sàpiguen.', v => { first = v; step2(); }));
        const step2 = () => area.replaceChildren(M.pinPad('Repeteix el PIN', null, (v, dots) => {
          if (v === first) { M.state.pin = v; M.save(); M.toast('PIN desat'); done(true); }
          else { M.shake(dots); M.toast('No coincideix. Torna-hi.'); setTimeout(step1, 700); }
        }));
        step1();
      } else {
        area.append(M.pinPad(title, null, (v, dots) => {
          if (v === M.state.pin) done(true); else { M.shake(dots); M.toast('PIN incorrecte'); }
        }));
      }
      M.modal(area, { buttons: [{ label: 'Cancel·la', value: false }], cls: 'modal-pin' }).then(() => res(ok));
    });
  };

  /* ---------- Temps de joc de cada dia ----------
     Es compta només mentre la pàgina és visible i l'infant hi interactua (com a molt 60 s sense tocar res).
     Quan s'acaba el temps del dia es mostra "Prou per avui!". La família pot afegir 3 minuts amb el PIN. */
  const TICK = 5;
  M.EXTRA_MIN = 3;
  M.limitSecs = function (p = M.me()) {
    const min = M.state.cfg.minuts;
    if (!min) return Infinity; // sense límit
    return (min + ((p && p.extra[M.dayKey()]) || 0)) * 60;
  };
  M.usedSecs = (p = M.me()) => (p && p.days[M.dayKey()]) || 0;
  M.leftSecs = (p = M.me()) => Math.max(0, M.limitSecs(p) - M.usedSecs(p));
  M.timeUp = (p = M.me()) => M.leftSecs(p) <= 0;
  M.addExtra = function (p = M.me(), min = M.EXTRA_MIN) {
    if (!p) return;
    const d = M.dayKey();
    p.extra[d] = (p.extra[d] || 0) + min;
    // només guardem els darrers 14 dies
    Object.keys(p.extra).sort().slice(0, -14).forEach(k => delete p.extra[k]);
    M.save(); M.paintClock();
  };

  // pantalles on no compta el temps (triar jugador, zona de pares, àlbum)
  const NO_COMPTA = ['perfils', 'pares', 'album', 'prou'];
  let lastAct = Date.now();
  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
  setInterval(() => {
    const p = M.me();
    if (!p || document.visibilityState !== 'visible' || Date.now() - lastAct > 60000 || NO_COMPTA.includes(M.route)) return;
    const d = M.dayKey();
    const wasLeft = M.leftSecs(p);
    p.days[d] = (p.days[d] || 0) + TICK;
    M.saveSoon();
    M.paintClock();
    const left = M.leftSecs(p);
    if (wasLeft > 60 && left <= 60 && left > 0) M.toast('Queda poquet! Acaba aquesta activitat 🙂', 3500);
    if (left <= 0 && wasLeft > 0) M.onTimeUp();
  }, TICK * 1000);

  /* Rellotge de sol a la barra de dalt: es va buidant a poc a poc (sense números ni compte enrere) */
  M.paintClock = function () {
    const el = M.$('#sol'); if (!el) return;
    const p = M.me();
    const lim = M.limitSecs(p);
    if (!p || lim === Infinity) { el.hidden = true; return; }
    el.hidden = false;
    const frac = Math.max(0, Math.min(1, M.leftSecs(p) / lim));
    el.style.setProperty('--f', frac.toFixed(3));
    el.classList.toggle('low', frac < 0.2);
    el.title = frac > 0 ? 'Temps de joc d\'avui' : "S'ha acabat el temps d'avui";
  };

  /* Quan s'acaba el temps: si hi ha una activitat en marxa, la deixem acabar la pregunta (M.busy) */
  let pending = false;
  M.onTimeUp = function () {
    if (M.busy) { pending = true; return; }
    M.showProu();
  };
  /* Les activitats criden això entre pregunta i pregunta: torna true si cal parar */
  M.checkTime = function () {
    if (M.timeUp()) { pending = false; M.showProu(); return true; }
    return false;
  };
  M.releaseBusy = function () { M.busy = false; if (pending) { pending = false; if (M.timeUp()) M.showProu(); } };

  let showing = false;
  M.showProu = async function () {
    if (showing || !M.me() || !M.timeUp()) return;
    showing = true;
    const p = M.me();
    const today = M.dayKey();
    const starsToday = p.sessions.filter(s => M.dayKey(new Date(s.d)) === today).reduce((a, s) => a + (s.stars || 0), 0);
    const body = h('div', { class: 'center prou' },
      h('div', { class: 'prou-art', 'aria-hidden': 'true' }, '🌙'),
      h('h2', { class: 'txt' }, 'Prou per avui!'),
      h('p', { class: 'txt' }, 'Ho has fet molt bé, ' + p.name + '.'),
      starsToday ? h('p', { class: 'prou-stars', 'aria-label': starsToday + ' estrelles avui' }, '★ ' + starsToday) : null,
      h('p', { class: 'txt muted' }, 'Demà hi tornem. 👋'));
    const extraBtn = h('button', { class: 'btn btn-ghost btn-sm', type: 'button' }, '👪 +' + M.EXTRA_MIN + ' minuts');
    body.append(h('div', { class: 'row-btns' }, extraBtn));
    let added = false;
    const dlg = M.modal(body, { dismiss: false, buttons: [{ label: 'Fins demà 👋', value: 'bye', primary: true }], cls: 'modal-prou' });
    extraBtn.addEventListener('click', async () => {
      if (await M.askPin('PIN per afegir ' + M.EXTRA_MIN + ' minuts')) {
        M.addExtra(p); added = true; M.toast('+' + M.EXTRA_MIN + ' minuts');
        const d = extraBtn.closest('dialog'); if (d) d.close();
      }
    });
    await dlg;
    showing = false;
    if (!added && M.timeUp()) {
      if (M.routes.prou) M.go('prou'); else location.href = M.portal('prou');
    }
  };

  /* Després de cada canvi de pantalla: pinta el sol i, si ja no queda temps, ho diu */
  M.afterRender = function (name) {
    M.paintClock();
    if (!NO_COMPTA.includes(name) && M.me() && M.timeUp()) M.showProu();
  };
})(window.M);
