/* Aprenen amb jocs 1er · portal del curs: qui juga, matèries, àlbum i "prou per avui" */
'use strict';
(function (M) {
  const { h } = M;

  /* Editor de perfil: nom, animal i tipus de lletra */
  M.editProfile = async function (p, isNew) {
    let av = p.avatar, ll = p.lletra || 'pal';
    const name = h('input', { class: 'input', maxlength: 20, value: p.name || '', placeholder: 'Nom', 'aria-label': 'Nom', autocomplete: 'off' });
    const grid = h('div', { class: 'av-grid', role: 'group', 'aria-label': 'Animal' });
    const paint = () => grid.replaceChildren(...M.AVATARS.map(a => h('button', { class: 'av' + (a === av ? ' on' : ''), type: 'button', 'aria-pressed': String(a === av), 'aria-label': 'Animal ' + a, onclick: () => { av = a; paint(); } }, a)));
    paint();
    const lls = h('div', { class: 'lletres', role: 'group', 'aria-label': 'Tipus de lletra' });
    const paintL = () => lls.replaceChildren(...M.LLETRES.map(l => h('button', { class: 'lletra-opt' + (l.id === ll ? ' on' : ''), type: 'button', 'aria-pressed': String(l.id === ll), 'data-lletra': l.id, onclick: () => { ll = l.id; paintL(); } },
      h('span', { class: 'lletra-mostra' }, l.id === 'pal' ? 'HOLA' : 'Hola'), h('small', null, l.nom))));
    paintL();
    const ok = await M.modal(h('div', { class: 'adult-ui' }, h('h2', null, isNew ? 'Nou jugador' : 'Edita el perfil'),
      h('label', { class: 'lbl' }, 'Com et dius?'), name,
      h('p', { class: 'lbl' }, 'Tria el teu animal'), grid,
      h('p', { class: 'lbl' }, 'Quina lletra llegeix millor?'), lls,
      h('p', { class: 'muted small' }, 'Es pot canviar quan vulgueu a la zona de pares.')),
    { buttons: [{ label: 'Cancel·la', value: false }, { label: isNew ? 'Crea' : 'Desa', value: true, primary: true }] });
    if (!ok) return false;
    const nm = name.value.trim();
    if (!nm) { M.toast('Cal escriure un nom'); return false; }
    p.name = nm.slice(0, 20); p.avatar = av; p.lletra = ll; p.nameAt = Date.now();
    return true;
  };

  /* ---------- Qui juga? ---------- */
  M.routes.perfils = function (main) {
    const ps = M.state.profiles;
    if (!ps.length) {
      main.append(h('div', { class: 'welcome' },
        h('div', { class: 'welcome-art', 'aria-hidden': 'true' }, ['🔢', '📦', '⭐', '🐸', '🎈'].map((e, i) => h('span', { style: { animationDelay: i * 0.15 + 's' } }, e))),
        h('h1', null, 'Aprenen amb jocs 1er'),
        h('p', null, 'Petits jocs per repassar el que fem a classe. Unes quantes activitats cada dia, i prou!'),
        h('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: create }, 'Comencem! →'),
        h('p', { class: 'muted small' }, 'Tot es guarda en aquest aparell. No cal internet ni cap compte.')));
    } else {
      main.append(h('h1', { class: 'center who-title txt' }, 'Qui juga avui?'),
        h('div', { class: 'players' }, ps.map(p => h('button', { class: 'player', type: 'button', 'data-lletra': p.lletra, onclick: () => { M.state.active = p.id; M.save(); M.go('inici'); } },
          h('span', { class: 'pl-av', 'aria-hidden': 'true' }, p.avatar), h('b', { class: 'txt' }, p.name), h('small', null, '★ ' + M.totalStars(p)))),
          h('button', { class: 'player add', type: 'button', onclick: create }, h('span', { class: 'pl-av', 'aria-hidden': 'true' }, '＋'), h('b', null, 'Nou jugador'))));
    }
    main.append(h('a', { class: 'parents-link', href: '#/pares' }, '👪 Zona de pares'));
    async function create() {
      const p = M.newProfile('', M.pick(M.AVATARS));
      if (await M.editProfile(p, true)) {
        M.state.profiles.push(p); M.state.active = p.id; M.save();
        M.go('inici');
      }
    }
  };

  /* ---------- Inici del curs: les matèries ---------- */
  M.routes.inici = function (main) {
    const p = M.me();
    main.append(h('div', { class: 'hello' },
      h('span', { class: 'hello-av', 'aria-hidden': 'true' }, p.avatar),
      h('div', null, h('h1', { class: 'txt' }, 'Hola, ' + p.name + '!'), h('p', { class: 'txt muted' }, 'Què vols repassar?'))));
    main.append(h('div', { class: 'subjects' }, M.MATERIES.map(m => {
      const inner = [h('span', { class: 'sub-e', 'aria-hidden': 'true' }, m.e), h('b', { class: 'txt' }, m.nom),
        m.aviat ? h('small', { class: 'soon' }, 'Aviat') : h('small', { class: 'sub-stars' }, '★ ' + (p.stars[m.id] || 0))];
      return m.aviat
        ? h('div', { class: 'subject off', style: { '--c': m.color }, 'aria-disabled': 'true' }, inner)
        : h('a', { class: 'subject', style: { '--c': m.color }, href: M.BASE + m.href }, inner);
    })));
    const next = M.ESTRELLES_PER_ADHESIU - (M.totalStars(p) % M.ESTRELLES_PER_ADHESIU);
    main.append(h('a', { class: 'card album-teaser', href: '#/album' },
      h('span', { class: 'at-e', 'aria-hidden': 'true' }, p.stickers.length ? p.stickers[p.stickers.length - 1] : '📒'),
      h('span', null, h('b', { class: 'txt' }, 'El meu àlbum'), h('br'), h('small', { class: 'muted' }, p.stickers.length + ' adhesius · en falten ' + next + ' ★ per al següent'))));
  };

  /* ---------- Àlbum d'adhesius (un per perfil, amb les estrelles de totes les matèries) ---------- */
  M.routes.album = function (main) {
    const p = M.me();
    main.append(M.pageHead('El meu àlbum', { back: 'inici', emoji: '📒', sub: 'Cada ' + M.ESTRELLES_PER_ADHESIU + ' estrelles, un adhesiu nou.' }));
    const tot = M.totalStars(p);
    const frac = (tot % M.ESTRELLES_PER_ADHESIU) / M.ESTRELLES_PER_ADHESIU;
    main.append(h('div', { class: 'card' },
      h('div', { class: 'row-between' }, h('b', null, '★ ' + tot), h('small', { class: 'muted' }, 'Proper adhesiu')),
      h('progress', { class: 'bar-prog', max: 100, value: Math.round(frac * 100), 'aria-label': 'Camí cap al proper adhesiu' }),
      h('div', { class: 'chips static' }, M.MATERIES.filter(m => !m.aviat).map(m => h('span', { class: 'chip', style: { '--c': m.color } }, m.e + ' ★ ' + (p.stars[m.id] || 0))))));
    main.append(h('div', { class: 'album' }, M.ADHESIUS.map(s => {
      const has = p.stickers.includes(s);
      return h('div', { class: 'sticker' + (has ? ' has' : '') + (p.newSticker === s ? ' new' : ''), 'aria-label': has ? 'Adhesiu ' + s : 'Adhesiu per aconseguir' }, has ? s : '?');
    })));
    if (p.newSticker) { p.newSticker = null; M.saveSoon(); }
  };

  /* ---------- Prou per avui ---------- */
  M.routes.prou = function (main) {
    const p = M.me();
    if (!M.timeUp()) { M.go('inici'); return; }
    main.append(h('div', { class: 'welcome prou-page' },
      h('div', { class: 'prou-art', 'aria-hidden': 'true' }, '🌙'),
      h('h1', { class: 'txt' }, 'Prou per avui!'),
      h('p', { class: 'txt' }, 'Ho has fet molt bé, ' + p.name + '. Demà hi tornem.'),
      h('div', { class: 'row-btns' },
        h('a', { class: 'btn btn-soft', href: '#/album' }, '📒 Mira el teu àlbum'),
        h('a', { class: 'btn btn-ghost', href: '#/perfils' }, '👥 Canvia de jugador')),
      h('button', { class: 'linkish', type: 'button', onclick: async () => {
        if (await M.askPin('PIN per afegir ' + M.EXTRA_MIN + ' minuts')) { M.addExtra(p); M.toast('+' + M.EXTRA_MIN + ' minuts'); M.go('inici'); }
      } }, '👪 Afegir ' + M.EXTRA_MIN + ' minuts (família)')));
  };
})(window.M);
