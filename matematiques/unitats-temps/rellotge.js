/* Unitats de temps · peça del rellotge, copiada del portal de 3r (matematiques/hora/rellotge.js de Laia-ia/aprenem-amb-jocs-3r).
   Si es millora allà, es pot tornar a copiar. Reaprofitable (només necessita M.h i M.svg):
   - l'hora dita en català amb el sistema de quarts (mai «les tres i quart»)
   - rellotge d'agulles (estàtic o per moure les agulles), rellotge digital i recta del temps
   Les hores es guarden com a minuts: 0–719 en un rellotge d'agulles (12 h) i 0–1439 en un dia. */
'use strict';
(function (M) {
  const { h } = M;
  const R = M.REL = {};

  /* ---------- Colors fixos (sempre els mateixos a totes les pantalles) ---------- */
  // 1r, 2n, 3r i 4t quart de l'hora. Pensats també per a daltonisme: el 1r i el 3r són foscos i poc saturats
  // (terracota i verd fosc), el 2n i el 4t clars i saturats (groc i verd menta). Quarts del costat = clar/fosc;
  // quarts oposats = càlid/fred. Comprovats amb simulació de protanopia, deuteranopia i tritanopia.
  R.QCOLORS = ['#A9592A', '#FFD43B', '#2F6F6A', '#7FE3C4'];
  R.QTEXT = ['#fff', '#2b2d42', '#fff', '#2b2d42']; // color de lletra llegible a sobre de cada quart
  // Agulles: colors que no són de cap quart, amb vora blanca perquè es vegin sobre tots
  R.CURTA = '#1F4FD8';  // agulla curta (hores), blava
  R.LLARGA = '#16161f'; // agulla llarga (minuts), negra

  /* ---------- L'hora en paraules (sistema de quarts) ---------- */
  const HORES = ['dotze', 'una', 'dues', 'tres', 'quatre', 'cinc', 'sis', 'set', 'vuit', 'nou', 'deu', 'onze', 'dotze'];
  const NUM = ['zero', 'un', 'dos', 'tres', 'quatre', 'cinc', 'sis', 'set'];
  const h12 = x => ((x % 12) + 12) % 12 || 12;
  R.h12 = h12;
  const de = n => (n === 1 || n === 11) ? "d'" + HORES[n] : 'de ' + HORES[n];          // de tres, d'una, d'onze
  const lesH = n => n === 1 ? 'la una' : 'les ' + HORES[n];                             // la una, les dues
  const minuts = r => r === 5 ? 'cinc' : NUM[r] + ' ' + (r === 1 ? 'minut' : 'minuts');
  const QUARTS = ['', 'un quart', 'dos quarts', 'tres quarts'];
  const verb = s => /^(la una|un quart)/.test(s) ? 'És ' : /^falta /.test(s) ? '' : /^falten /.test(s) ? '' : 'Són ';

  /* Part sense verb: «dos quarts i cinc de quatre», «les tres menys cinc», «falten dos minuts per a un quart de tres» */
  R.frase = function (t) {
    t = ((t % 720) + 720) % 720;
    const hh = h12(Math.floor(t / 60)), m = t % 60, nx = h12(hh + 1);
    const base = q => q === 0 ? lesH(hh) : q === 4 ? lesH(nx) : QUARTS[q] + ' ' + de(nx);
    const q = Math.floor(m / 15), r = m % 15;
    if (r === 0) return base(q);
    if (r <= 7) return q === 0 ? lesH(hh) + ' i ' + minuts(r) : QUARTS[q] + ' i ' + minuts(r) + ' ' + de(nx);
    const falta = 15 - r, seg = q + 1;
    if (falta === 5) return seg === 4 ? lesH(nx) + ' menys cinc' : QUARTS[seg] + ' menys cinc ' + de(nx);
    return (falta === 1 ? 'falta un minut per a ' : 'falten ' + NUM[falta] + ' minuts per a ') + base(seg);
  };
  /* Frase completa amb verb: «Són dos quarts de quatre.» (amb el moment del dia si es dona el dia sencer) */
  R.diu = function (t, { moment = false, punt = false } = {}) {
    const f = R.frase(t);
    let s = verb(f) + f;
    if (moment) s += ' ' + R.moment(t);
    s = s.charAt(0).toUpperCase() + s.slice(1);
    return punt ? s + '.' : s;
  };
  /* Resposta a «A quina hora…?»: «A les tres», «A la una», «A un quart de quatre», «Quan falten dos minuts per a les tres» */
  R.aLes = function (t, { moment = false, punt = false } = {}) {
    const f = R.frase(t);
    let s = (/^falt/.test(f) ? 'quan ' : 'a ') + f;
    if (moment) s += ' ' + R.moment(t);
    s = s.charAt(0).toUpperCase() + s.slice(1);
    return punt ? s + '.' : s;
  };
  /* Moment del dia (t = minuts del dia, 0–1439) */
  R.MOMENTS = [
    { id: 'nit', de: 0, fins: 360, nom: 'de la nit', e: '🌙', color: '#3b3f8f' },
    { id: 'mati', de: 360, fins: 720, nom: 'del matí', e: '🌅', color: '#f6c54a' },
    { id: 'migdia', de: 720, fins: 900, nom: 'del migdia', e: '☀️', color: '#ffb02e' },
    { id: 'tarda', de: 900, fins: 1200, nom: 'de la tarda', e: '🌤️', color: '#f08a24' },
    { id: 'vespre', de: 1200, fins: 1320, nom: 'del vespre', e: '🌆', color: '#a05ad6' },
    { id: 'nit2', de: 1320, fins: 1440, nom: 'de la nit', e: '🌙', color: '#3b3f8f' }
  ];
  R.momentDe = t => { t = ((t % 1440) + 1440) % 1440; return R.MOMENTS.find(x => t >= x.de && t < x.fins); };
  R.moment = t => R.momentDe(t).nom;

  /* Digital: «3:05» (12 h) o «15:05» (24 h) */
  R.dig = (t, dia = false) => {
    t = ((t % (dia ? 1440 : 720)) + (dia ? 1440 : 720)) % (dia ? 1440 : 720);
    const hh = Math.floor(t / 60), m = t % 60;
    return (dia ? String(hh).padStart(2, '0') : String(h12(hh))) + ':' + String(m).padStart(2, '0');
  };
  /* Durada en paraules: «1 hora i 20 minuts» */
  R.durada = min => {
    const hh = Math.floor(min / 60), m = min % 60;
    const ph = hh ? hh + ' ' + (hh === 1 ? 'hora' : 'hores') : '', pm = m ? m + ' ' + (m === 1 ? 'minut' : 'minuts') : '';
    return ph && pm ? ph + ' i ' + pm : ph || pm || '0 minuts';
  };

  /* ---------- Rellotge d'agulles (SVG) ----------
     opcions: t (minuts), quarts (pinta els 4 quarts), anella (números dels minuts per fora), packs (agrupa cada quart amb el seu «menys cinc» i «i cinc»),
     curta / llarga (amagar una agulla), numeros, mou (es poden moure les agulles), pas (minuts per salt en moure),
     onChange(t), mida (classe), destaca: 'curta' | 'llarga' | null */
  R.rellotge = function (o = {}) {
    let t = ((o.t || 0) % 720 + 720) % 720;
    const pas = o.pas || 1;
    const S = M.svg;
    const ambAnella = o.anella || o.mou; // al rellotge per moure, l'anella es pot encendre i apagar
    const VB = ambAnella ? 134 : 108;
    const svg = S('svg', { class: 'rell' + (o.mou ? ' rell-mou' : '') + (o.petit ? ' rell-petit' : ''), viewBox: `${-VB} ${-VB} ${VB * 2} ${VB * 2}`, role: 'img' });
    const titol = S('title'); svg.append(titol);
    svg.append(S('circle', { r: 102, fill: '#fff', stroke: '#2b2d42', 'stroke-width': 5 }));
    const quarts = S('g', { class: 'rell-quarts' });
    for (let i = 0; i < 4; i++) {
      const a0 = (i * 90 - 90) * Math.PI / 180, a1 = ((i + 1) * 90 - 90) * Math.PI / 180, rr = 84; // la vora de les marques queda blanca
      quarts.append(S('path', { d: `M0 0 L${rr * Math.cos(a0)} ${rr * Math.sin(a0)} A${rr} ${rr} 0 0 1 ${rr * Math.cos(a1)} ${rr * Math.sin(a1)} Z`, fill: R.QCOLORS[i] }));
    }
    svg.append(quarts);
    const marques = S('g');
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, gros = i % 5 === 0;
      marques.append(S('line', { x1: Math.sin(a) * (gros ? 86 : 92), y1: -Math.cos(a) * (gros ? 86 : 92), x2: Math.sin(a) * 98, y2: -Math.cos(a) * 98, stroke: '#2b2d42', 'stroke-width': gros ? 3 : 1.2, 'stroke-linecap': 'round' }));
    }
    svg.append(marques);
    const fonsNums = S('g', { class: 'rell-fons-nums' }); // amb els quarts pintats, cada número va sobre un cercle blanc
    const nums = S('g', { class: 'rell-nums' });
    for (let n = 1; n <= 12; n++) {
      const a = n * 30 * Math.PI / 180;
      fonsNums.append(S('circle', { cx: Math.sin(a) * 72, cy: -Math.cos(a) * 72, r: 14, fill: '#fff' }));
      nums.append(S('text', { x: Math.sin(a) * 72, y: -Math.cos(a) * 72 + 7, 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 800, fill: '#2b2d42' }, String(n)));
    }
    svg.append(fonsNums, nums);
    const anella = S('g', { class: 'rell-anella' });
    if (ambAnella) {
      { // paquets (es veuen amb o.packs): cada quart (o l'en punt) amb el seu «menys cinc» i el seu «i cinc»
        const arc = (k, w, color) => { const a0 = (k * 90 - 36 - 90) * Math.PI / 180, a1 = (k * 90 + 36 - 90) * Math.PI / 180;
          return S('path', { d: `M${119 * Math.cos(a0)} ${119 * Math.sin(a0)} A119 119 0 0 1 ${119 * Math.cos(a1)} ${119 * Math.sin(a1)}`, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }); };
        for (let k = 0; k < 4; k++) anella.append(arc(k, 33, '#2b2d42'), arc(k, 29, '#efeadf'));
      }
      for (let i = 0; i < 12; i++) {
        const a = i * 30 * Math.PI / 180;
        anella.append(S('circle', { cx: Math.sin(a) * 119, cy: -Math.cos(a) * 119, r: 12.5, fill: R.QCOLORS[Math.floor(i / 3)], stroke: '#2b2d42', 'stroke-width': 1.5 }),
          S('text', { x: Math.sin(a) * 119, y: -Math.cos(a) * 119 + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: R.QTEXT[Math.floor(i / 3)] }, String(i * 5).padStart(2, '0')));
      }
      svg.append(anella);
    }
    const llarga = S('g', { class: 'rell-llarga' }, S('line', { x1: 0, y1: 12, x2: 0, y2: -84, stroke: '#fff', 'stroke-width': 10, 'stroke-linecap': 'round', class: 'rell-vora' }), S('line', { x1: 0, y1: 12, x2: 0, y2: -84, stroke: R.LLARGA, 'stroke-width': 6, 'stroke-linecap': 'round' }), S('circle', { cx: 0, cy: -84, r: 0.1 }));
    const curta = S('g', { class: 'rell-curta' }, S('line', { x1: 0, y1: 10, x2: 0, y2: -52, stroke: '#fff', 'stroke-width': 15, 'stroke-linecap': 'round', class: 'rell-vora' }), S('line', { x1: 0, y1: 10, x2: 0, y2: -52, stroke: R.CURTA, 'stroke-width': 11, 'stroke-linecap': 'round' }));
    const halo = S('circle', { class: 'rell-halo', r: 0, fill: 'none' });
    svg.append(halo, curta, llarga, S('circle', { r: 7, fill: R.LLARGA, stroke: '#fff', 'stroke-width': 2 }));
    const api = { el: svg };
    function pinta() {
      const hh = (t / 60) % 12, m = t % 60;
      curta.setAttribute('transform', `rotate(${hh * 30})`);
      llarga.setAttribute('transform', `rotate(${m * 6})`);
      titol.textContent = o.amagaTitol ? 'Rellotge' : 'Rellotge: ' + R.diu(t);
      quarts.style.display = o.quarts ? '' : 'none';
      anella.style.display = o.anella ? '' : 'none';
      anella.querySelectorAll('path').forEach(x => { x.style.display = o.packs ? '' : 'none'; });
      fonsNums.style.display = o.quarts && o.numeros !== false ? '' : 'none';
      curta.style.display = o.curta === false ? 'none' : '';
      llarga.style.display = o.llarga === false ? 'none' : '';
      curta.classList.toggle('destaca', o.destaca === 'curta');
      llarga.classList.toggle('destaca', o.destaca === 'llarga');
    }
    api.set = nt => { t = ((nt % 720) + 720) % 720; pinta(); };
    api.get = () => t;
    api.opcions = canvis => { Object.assign(o, canvis); pinta(); };
    api.moure = delta => { api.set(t + delta); o.onChange && o.onChange(t, delta); }; // delta: per saber si s'ha passat de les 12 (dia de 24 h)
    pinta();
    if (o.mou) {
      // s'arrossega l'agulla llarga i la curta avança sola (com un rellotge de debò)
      svg.setAttribute('tabindex', '0');
      svg.setAttribute('aria-label', 'Rellotge per moure. Arrossega l’agulla llarga, o fes servir les fletxes.');
      let drag = false;
      const angle = e => {
        const r = svg.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
        return (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
      };
      const mouA = e => {
        let mm = Math.round(angle(e) / 6 / pas) * pas % 60;
        let delta = mm - (t % 60);
        if (delta < -30) delta += 60; if (delta > 30) delta -= 60;
        if (delta) { t = ((t + delta) % 720 + 720) % 720; pinta(); o.onChange && o.onChange(t, delta); }
      };
      svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); mouA(e); e.preventDefault(); });
      svg.addEventListener('pointermove', e => { if (drag) mouA(e); });
      svg.addEventListener('pointerup', () => { drag = false; });
      svg.addEventListener('pointercancel', () => { drag = false; });
      svg.addEventListener('keydown', e => {
        const d = { ArrowRight: pas, ArrowUp: pas, ArrowLeft: -pas, ArrowDown: -pas, PageUp: 60, PageDown: -60 }[e.key];
        if (d) { api.moure(d); e.preventDefault(); }
      });
    }
    return api;
  };

  /* Rellotge per moure amb botons a sota (per als dits petits i per al teclat) */
  R.rellotgeMou = function (o = {}) {
    const lbl = o.pas >= 60 ? '1 hora' : o.pas + ' min';
    const r = R.rellotge(Object.assign({ mou: true }, o));
    const b = (txt, d, aria) => h('button', { class: 'btn btn-soft btn-sm', type: 'button', 'aria-label': aria, onclick: () => r.moure(d) }, txt);
    r.wrap = h('div', { class: 'rell-wrap' }, r.el,
      h('div', { class: 'row-btns rell-btns' },
        o.pas < 60 ? b('− ' + lbl, -o.pas, 'Enrere ' + lbl) : null, b('− 1 h', -60, 'Enrere una hora'),
        b('+ 1 h', 60, 'Endavant una hora'), o.pas < 60 ? b('+ ' + lbl, o.pas, 'Endavant ' + lbl) : null));
    return r;
  };

  /* ---------- Rellotge digital ---------- */
  R.digital = (t, dia = false, cls = '') => h('div', { class: 'digital ' + cls, role: 'img', 'aria-label': 'Rellotge digital: ' + R.dig(t, dia) }, R.dig(t, dia));

  /* ---------- Recta del temps (per a les durades) ----------
     des, fins: minuts; salts: [{ fins, text }] (opcional: si no n'hi ha, només marca l'inici i el final) */
  R.recta = function (des, fins, { salts = [], amagaFinal = false } = {}) {
    const S = M.svg;
    const a = Math.floor(des / 60) * 60, b = Math.ceil(Math.max(fins, des + 1) / 60) * 60;
    const W = 320, X0 = 18, X1 = W - 18, Y = 70;
    const x = t => X0 + (X1 - X0) * (t - a) / (b - a);
    // si hi ha salts estrets, a sobre només hi va el número del salt i el text va en una llegenda a sota
    let p0 = des; const estrets = salts.some(s => { const w = x(s.fins) - x(p0); p0 = s.fins; return w < 48; });
    const filesLlegenda = estrets ? Math.ceil(salts.length / 4) : 0;
    const svg = S('svg', { class: 'recta', viewBox: `0 0 ${W} ${118 + filesLlegenda * 16}`, role: 'img', 'aria-label': 'Recta del temps' + (salts.length ? ': ' + salts.map(s => s.text).join(', ') : '') });
    svg.append(S('line', { x1: X0, y1: Y, x2: X1, y2: Y, stroke: '#2b2d42', 'stroke-width': 3, 'stroke-linecap': 'round' }));
    const pasMarca = b - a > 180 ? 30 : 5;
    for (let t = a; t <= b; t += pasMarca) {
      const gran = t % 60 === 0, quart = t % 15 === 0;
      svg.append(S('line', { x1: x(t), y1: Y - (gran ? 9 : quart ? 6 : 3), x2: x(t), y2: Y + (gran ? 9 : quart ? 6 : 3), stroke: '#2b2d42', 'stroke-width': gran ? 2.5 : 1.2 }));
      if (gran) svg.append(S('text', { x: x(t), y: Y + 26, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#2b2d42' }, R.dig(t)));
    }
    let prev = des;
    salts.forEach((s, i) => {
      const x0 = x(prev), x1 = x(s.fins), mid = (x0 + x1) / 2, alt = Math.min(34, 10 + (x1 - x0) / 4);
      const arc = `M${x0} ${Y - 4} Q${mid} ${Y - 4 - alt * 2} ${x1} ${Y - 4}`;
      svg.append(S('path', { d: arc, fill: 'none', stroke: '#2b2d42', 'stroke-width': 6, 'stroke-linecap': 'round' }),
        S('path', { d: arc, fill: 'none', stroke: R.QCOLORS[i % 4], 'stroke-width': 3.5, 'stroke-linecap': 'round' }),
        estrets ? S('circle', { cx: mid, cy: Y - 14 - alt, r: 8, fill: '#fff', stroke: '#2b2d42', 'stroke-width': 1.5 }) : null,
        S('text', { x: mid, y: Y - (estrets ? 10 : 8) - alt, 'text-anchor': 'middle', 'font-size': estrets ? 11 : 12, 'font-weight': 800, fill: '#2b2d42' }, estrets ? String(i + 1) : s.text));
      prev = s.fins;
    });
    const punt = (t, color, txt) => { svg.append(S('circle', { cx: x(t), cy: Y, r: 6, fill: color }), S('text', { x: x(t), y: Y + 42, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: color }, txt)); };
    punt(des, R.CURTA, 'inici');
    if (!amagaFinal) punt(fins, '#e5484d', 'final');
    for (let f = 0; f < filesLlegenda; f++) svg.append(S('text', { x: W / 2, y: 132 + f * 16, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#2b2d42' },
      salts.slice(f * 4, f * 4 + 4).map((s, j) => `${f * 4 + j + 1}) ${s.text}`).join('  ·  ')));
    return svg;
  };
  /* Un altre camí: primer hores senceres, després quarts i al final els minuts que queden */
  R.saltsQuarts = function (des, fins) {
    const out = []; let t = des;
    while (t + 60 <= fins) { out.push({ fins: t + 60, text: '+1 h' }); t += 60; }
    while (t + 15 <= fins) { out.push({ fins: t + 15, text: '+1 quart' }); t += 15; }
    if (t < fins) out.push({ fins, text: '+' + (fins - t) + ' min' });
    return out;
  };
  /* Salts naturals: fins a l'hora en punt, hores senceres, i els minuts que queden */
  R.saltsNaturals = function (des, fins) {
    const out = []; let t = des;
    const enPunt = Math.ceil(t / 60) * 60;
    if (enPunt > t && enPunt <= fins) { out.push({ fins: enPunt, text: '+' + (enPunt - t) + ' min' }); t = enPunt; }
    while (t + 60 <= fins) { out.push({ fins: t + 60, text: '+1 h' }); t += 60; }
    if (t < fins) out.push({ fins, text: '+' + (fins - t) + ' min' });
    return out;
  };
})(window.M);
