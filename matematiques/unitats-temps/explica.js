/* Unitats de temps · "Entén-ho": peces per explicar cada nivell de maneres diferents.
   Sistema de quarts català (mai «i quart» ni «i mitja»). Els 4 quarts sempre amb els mateixos colors (M.REL.QCOLORS). */
'use strict';
(function (M) {
  const { h } = M;
  const R = M.REL, CAL = M.CAL;
  const UT = M.UT = {};
  const E = M.EXPLICA = {};

  /* ---------- Peces comunes ---------- */
  UT.frase = t => R.diu(t, { punt: true });
  /* Frase de l'hora amb el quart pintat del seu color */
  UT.fraseEl = (t, cls = '') => {
    const m = t % 60, q = Math.floor(m / 15);
    return h('span', { class: 'frase-hora txt ' + cls, style: m && m % 15 === 0 ? { '--q': R.QCOLORS[q - 1] } : null }, UT.frase(t));
  };
  UT.rell = (t, o = {}) => R.rellotge(Object.assign({ t }, o));
  UT.petit = (t, o = {}) => R.rellotge(Object.assign({ t, petit: true, amagaTitol: !!o.amagaTitol }, o)).el;
  /* Rellotge per moure. Amb pas de 60 minuts es mou l'agulla curta (en punt); si no, la llarga (i la curta la segueix). */
  UT.mou = function (o) {
    const r = R.rellotgeMou(Object.assign({ amagaTitol: true }, o));
    if (o.pas >= 60) {
      const svg = r.el;
      svg.setAttribute('aria-label', 'Rellotge per moure. Arrossega l’agulla curta, o fes servir les fletxes.');
      let drag = false;
      const posa = e => {
        const b = svg.getBoundingClientRect();
        const x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height / 2);
        const hh = Math.round(((Math.atan2(x, -y) * 180 / Math.PI + 360) % 360) / 30) % 12;
        if (hh * 60 !== r.get()) { r.set(hh * 60); o.onChange && o.onChange(r.get()); }
      };
      svg.addEventListener('pointerdown', e => { drag = true; posa(e); });
      svg.addEventListener('pointermove', e => { if (drag) posa(e); });
      svg.addEventListener('pointerup', () => { drag = false; });
      svg.addEventListener('pointercancel', () => { drag = false; });
    }
    return r;
  };
  /* Rellotge per jugar amb la frase que canvia sola */
  UT.joguina = function ({ t = 180, pas = 60, quarts = false, digital = false, text } = {}) {
    const out = h('p', { class: 'center bigq', 'aria-live': 'polite' });
    const dig = h('div', { class: 'center' });
    const pinta = v => { out.replaceChildren(UT.fraseEl(v)); if (digital) dig.replaceChildren(R.digital(v)); };
    const r = UT.mou({ t, pas, quarts, onChange: pinta });
    pinta(t);
    return h('div', null, text ? h('p', { class: 'txt' }, text) : null, r.wrap, out, digital ? dig : null);
  };
  /* Fila de rellotges petits amb la frase a sota */
  UT.filera = (ts, o = {}) => h('div', { class: 'rell-fila' }, ts.map(t => h('figure', { class: 'rell-fig' }, UT.petit(t, o), h('figcaption', null, UT.fraseEl(t)))));
  const p = (...k) => h('p', { class: 'txt' }, k);

  /* ---------- Les activitats del dia (per a les hores en punt) ---------- */
  UT.ACTIVITATS = [
    { t: 8 * 60, e: '🥣', a: 'Esmorzo' }, { t: 9 * 60, e: '🏫', a: 'Entro a l\'escola' }, { t: 13 * 60, e: '🍽️', a: 'Dino' },
    { t: 17 * 60, e: '🥪', a: 'Bereno' }, { t: 18 * 60, e: '⚽', a: 'Vaig a jugar al parc' }, { t: 20 * 60, e: '🛁', a: 'Em banyo' },
    { t: 21 * 60, e: '🍲', a: 'Sopo' }, { t: 22 * 60, e: '🛏️', a: 'Me\'n vaig a dormir' }, { t: 7 * 60, e: '⏰', a: 'Em llevo' }
  ];

  /* ---------- Explicacions de cada nivell ---------- */
  E.nivells = {
    5: [
      { t: 'Dues agulles', b: () => h('div', null,
        h('div', { class: 'duo' },
          h('figure', { class: 'rell-fig' }, UT.petit(180, { destaca: 'curta', amagaTitol: true }), h('figcaption', { class: 'txt' }, h('b', { style: { color: R.CURTA } }, 'La curta'), ' diu l\'hora.')),
          h('figure', { class: 'rell-fig' }, UT.petit(180, { destaca: 'llarga', amagaTitol: true }), h('figcaption', { class: 'txt' }, h('b', null, 'La llarga'), ' diu els minuts.'))),
        p('El rellotge té dues agulles. La ', h('b', { style: { color: R.CURTA } }, 'curta'), ' és blava i va a poc a poc. La ', h('b', null, 'llarga'), ' és negra i va més de pressa.')) },
      { t: 'La llarga fa la volta', b: () => h('div', null,
        p('Mou l\'agulla llarga amb el dit o amb els botons. Mira què fa la curta!'),
        UT.mou({ t: 180, pas: 15 }).wrap,
        p('Quan la llarga fa una volta sencera, la curta passa al número següent. Una volta de la llarga és ', h('b', null, '1 hora'), '.')) },
      { t: 'En punt', b: () => h('div', null,
        p('Quan l\'agulla llarga mira amunt, al ', h('b', null, '12'), ', diem que és ', h('b', null, 'en punt'), '.'),
        UT.filera([60, 240, 420]),
        p('Mira on és la curta i ja saps l\'hora.')) },
      { t: 'Què fem en una hora?', b: () => h('div', null,
        p('Una hora és prou llarga per fer moltes coses:'),
        h('ul', { class: 'llista-gran txt' }, h('li', null, '⚽ Un entrenament'), h('li', null, '🎬 Mirar una pel·lícula curta'), h('li', null, '🚶 Anar caminant a un poble del costat')),
        p('I un minut és molt curt: el que tardes a rentar-te les dents.')) }
    ],
    6: [
      { t: 'Llegim l\'hora en punt', b: () => h('div', null,
        p('La llarga al 12. La curta diu quina hora és.'),
        UT.filera([120, 300, 600])) },
      { t: 'Prova-ho tu', b: () => UT.joguina({ t: 180, pas: 60, text: 'Mou l\'agulla curta. La llarga es queda al 12: sempre és en punt.' }) },
      { t: 'El meu dia', b: () => h('div', null,
        p('Cada cosa que fem té la seva hora:'),
        h('ol', { class: 'dia-llista' }, UT.ACTIVITATS.filter(a => [8, 9, 13, 17, 21].includes(a.t / 60)).map(a => h('li', null, UT.petit(a.t), h('span', { class: 'txt' }, h('span', { 'aria-hidden': 'true' }, a.e + ' '), a.a, ': ', UT.fraseEl(a.t).textContent.replace(/\.$/, '').toLowerCase()))))) },
      { t: 'El rellotge digital', b: () => h('div', null,
        p('Hi ha rellotges sense agulles: els digitals. El primer número diu l\'hora. ', h('b', null, ':00'), ' vol dir en punt.'),
        h('div', { class: 'duo' }, UT.petit(240), R.digital(240)),
        p('Els dos diuen el mateix: són les quatre.')) }
    ],
    7: [
      { t: 'Mitja volta', b: () => h('div', null,
        p('Si la llarga fa mitja volta, del 12 al 6, han passat ', h('b', null, 'dos quarts'), ': el blau i el verd.'),
        UT.rell(210, { quarts: true, amagaTitol: true, llarga: true }).el,
        p('Mitja hora són dos quarts.')) },
      { t: 'De quatre? Per què?', b: () => h('div', null,
        p('Les tres ja han passat i anem cap a les quatre. Per això diem ', h('b', null, 'dos quarts de quatre'), ': dos quarts del camí cap a les quatre.'),
        UT.rell(210, { destaca: 'curta' }).el,
        p('Mira la curta: és entre el 3 i el 4. Sempre diem el número que ', h('b', null, 've'), '.')) },
      { t: 'Prova-ho tu', b: () => UT.joguina({ t: 180, pas: 30, quarts: true, text: 'Mou l\'agulla llarga. Fixa\'t quan és en punt i quan són dos quarts.' }) },
      { t: 'Com un pastís', b: () => h('div', null,
        p('El rellotge és com un pastís rodó. Si en menges la meitat, te n\'has menjat dos quarts.'),
        h('div', { class: 'duo' }, UT.petit(30, { quarts: true, amagaTitol: true }), h('span', { class: 'emoji-gran', 'aria-hidden': 'true' }, '🥧'))) }
    ],
    8: [
      { t: 'Quatre quarts', b: () => h('div', null,
        p('El rellotge es parteix en 4 trossos iguals: els ', h('b', null, 'quarts'), '. Cada quart té sempre el seu color.'),
        UT.rell(0, { quarts: true, amagaTitol: true, curta: false, llarga: false }).el,
        h('p', { class: 'center' }, R.QCOLORS.map((c, i) => h('span', { class: 'xip-quart txt', style: { '--q': c, '--qt': R.QTEXT[i] } }, ['1r', '2n', '3r', '4t'][i] + ' quart')))) },
      { t: 'La llarga va de quart en quart', b: () => h('div', null,
        p('Cada vegada que la llarga avança un color, passa un quart.'),
        UT.filera([180, 195, 210, 225, 240], { quarts: true })) },
      { t: 'Prova-ho tu', b: () => UT.joguina({ t: 180, pas: 15, quarts: true, text: 'Mou la llarga de quart en quart i llegeix l\'hora.' }) },
      { t: 'Sempre l\'hora que ve', b: () => h('div', null,
        p('Un quart, dos quarts i tres quarts sempre van ', h('b', null, 'cap a l\'hora que ve'), '. Si la curta és entre el 3 i el 4, diem «de quatre».'),
        UT.rell(225, { quarts: true, destaca: 'curta' }).el,
        p('Quan la llarga arriba al 12, ja és en punt: les quatre.')) }
    ],
    1: [
      { t: 'Els 7 dies', b: () => h('div', null,
        p('Una ', h('b', null, 'setmana'), ' té 7 dies. Sempre van en aquest ordre:'),
        h('div', { class: 'fitxes' }, CAL.DIES.map((d, i) => CAL.fitxaDia(i))),
        p('Cinc dies anem a l\'escola. El dissabte i el diumenge són el ', h('b', null, 'cap de setmana'), '.')) },
      { t: 'Ahir, avui i demà', b: () => {
        const i = CAL.diaSetmana(new Date());
        const col = (k, lbl) => h('div', { class: 'aad' }, h('small', { class: 'muted txt' }, lbl), CAL.fitxaDia((k + 7) % 7, { marca: lbl === 'avui' }));
        return h('div', null, p('Avui és ', h('b', null, CAL.DIES[i]), '.'), h('div', { class: 'aad-fila' }, col(i - 1, 'ahir'), col(i, 'avui'), col(i + 1, 'demà')),
          p('Ahir és el dia d\'abans. Demà és el dia de després.'));
      } },
      { t: 'Una roda que no s\'acaba', b: () => h('div', null,
        p('Després del diumenge torna a començar: dilluns!'),
        h('div', { class: 'roda-dies' }, CAL.DIES.map((d, i) => h('span', { style: { '--i': i } }, CAL.fitxaDia(i)))),
        p('Prova de dir-los ben de pressa, com una cançó.')) }
    ],
    3: [
      { t: 'Els 12 mesos', b: () => h('div', null,
        p('Un ', h('b', null, 'any'), ' té 12 mesos. El primer és el gener i l\'últim, el desembre.'),
        CAL.roda({ marca: new Date().getMonth() }),
        p('El mes pintat és el mes d\'ara: ', h('b', null, CAL.MESOS[new Date().getMonth()]), '.')) },
      { t: 'Endavant i enrere', b: () => {
        let m = new Date().getMonth();
        const zona = h('div');
        const pinta = () => zona.replaceChildren(CAL.roda({ marca: m }), h('p', { class: 'center bigq txt' }, CAL.MESOS[(m + 11) % 12], ' → ', h('b', null, CAL.MESOS[m]), ' → ', CAL.MESOS[(m + 1) % 12]));
        pinta();
        return h('div', null, p('Fes girar la roda. Després del desembre torna el gener.'), zona,
          h('div', { class: 'row-btns' }, h('button', { class: 'btn btn-soft', type: 'button', onclick: () => { m = (m + 11) % 12; pinta(); } }, '← Abans'), h('button', { class: 'btn btn-soft', type: 'button', onclick: () => { m = (m + 1) % 12; pinta(); } }, 'Després →')));
      } },
      { t: 'Els mesos i les coses que passen', b: () => h('div', null,
        h('ul', { class: 'llista-gran txt' },
          h('li', null, '🏫 Al setembre comencem l\'escola.'), h('li', null, '🎄 Al desembre és Nadal.'), h('li', null, '🐉 A l\'abril és Sant Jordi.'), h('li', null, '🏖️ Al juliol i l\'agost fem vacances.')),
        p('Quin mes és el teu aniversari?')) }
    ],
    4: [
      { t: 'Quatre estacions', b: () => h('div', null,
        p('L\'any té 4 ', h('b', null, 'estacions'), '. Cadascuna dura uns 3 mesos.'),
        h('div', { class: 'fitxes' }, CAL.ORDRE_EST.map(e => CAL.fitxaEst(e))),
        p('Quan s\'acaba l\'estiu torna la tardor.')) },
      { t: 'Com les reconeixem', b: () => {
        let k = 0;
        const zona = h('div');
        const pinta = () => { const e = CAL.ORDRE_EST[k]; zona.replaceChildren(h('h3', { class: 'center txt', style: { color: e.color } }, e.e + ' ' + CAL.majuscula(e.nom)), h('ul', { class: 'llista-gran txt' }, e.signes.map(s => h('li', null, s)))); };
        pinta();
        return h('div', null, zona, h('div', { class: 'row-btns' }, CAL.ORDRE_EST.map((e, i) => h('button', { class: 'btn btn-soft btn-sm', type: 'button', onclick: () => { k = i; pinta(); } }, e.e + ' ' + e.nom))));
      } },
      { t: 'Estacions i mesos', b: () => h('div', null,
        p('A la roda dels mesos, cada estació té el seu color. Les estacions canvien cap al dia 21 d\'un mes.'),
        CAL.roda(),
        p('Ara som a ', h('b', null, CAL.estacioDe(new Date().getMonth(), new Date().getDate()).nom), '.')) }
    ],
    2: [
      { t: 'Un full del calendari', b: () => { const d = new Date(); return h('div', null,
        p('Cada full del calendari és un mes. Cada fila és una setmana de 7 dies. Cada columna és un dia de la setmana.'),
        CAL.full(d.getFullYear(), d.getMonth(), { avui: d.getDate() }),
        p('El dia d\'avui és el rodó.')); } },
      { t: 'Quin dia de la setmana?', b: () => { const d = new Date(); const f = CAL.full(d.getFullYear(), d.getMonth(), {});
        const out = h('p', { class: 'center bigq txt', 'aria-live': 'polite' }, 'Toca un dia.');
        const f2 = CAL.full(d.getFullYear(), d.getMonth(), { tap: dia => { f2.marca([dia]); f2.columna(f2.diaSetmana(dia)); out.textContent = 'El ' + dia + ' és ' + CAL.DIES[f2.diaSetmana(dia)] + '.'; } });
        return h('div', null, p('Toca un número i puja per la columna fins a dalt: allà diu quin dia de la setmana és.'), f2, out); } },
      { t: 'Una setmana després', b: () => { const d = new Date();
        const out = h('p', { class: 'center bigq txt', 'aria-live': 'polite' }, 'Toca un dia de la primera fila.');
        const f = CAL.full(d.getFullYear(), d.getMonth(), { tap: dia => { const ds = []; for (let x = dia; x <= f.dies; x += 7) ds.push(x); f.marca(ds); out.textContent = ds.join(' → '); } });
        return h('div', null, p('Una setmana són 7 dies. Al calendari, una setmana després és just a sota: baixes una fila.'), f, out); } }
    ]
  };

  E.adult = {
    5: 'Primer, distingir les dues agulles: la curta marca les hores i la llarga els minuts. Una volta de la llarga és una hora. Un rellotge de joguina o un de paret amb agulles ajuda molt.',
    6: 'Hores en punt: la llarga al 12 i la curta a l\'hora. Relacioneu-les amb les rutines del dia (esmorzar, escola, sopar). El rellotge digital surt només com a ajuda: el primer número és l\'hora.',
    7: 'Fem servir el sistema de quarts: «dos quarts de quatre» (mai «les tres i mitja»). La clau és que diem l\'hora que ve, perquè la curta ja ha passat del 3 i va cap al 4.',
    8: 'A 1r només cal conèixer els quarts (familiarització), no dominar-los. Un quart, dos quarts i tres quarts, sempre amb els mateixos colors (blau, verd, taronja i vermell). La llarga avança tres números per cada quart. Si dubta, que compti els colors per on ha passat la llarga.',
    1: 'Els 7 dies en ordre, ahir/avui/demà i dies d\'escola o cap de setmana. Va molt bé preguntar-ho cada matí: «quin dia és avui? i demà?».',
    3: 'Els 12 mesos en ordre i que l\'any torna a començar. Lligueu-los a fets de la família: aniversaris, Nadal, Sant Jordi, les vacances.',
    4: 'Les 4 estacions, els seus mesos aproximats i com les reconeixem (temps, roba, natura). A 1r no cal memoritzar les dates exactes de canvi (cap al 21).',
    2: 'El full del calendari: files = setmanes, columnes = dies de la setmana. Una setmana després és la casella de sota (+7). Un calendari de paper a casa és el millor material.'
  };
})(window.M);
