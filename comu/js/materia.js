/* Aprenen amb jocs 1er · pàgina d'una matèria: agrupa les webs (conceptes) d'aquesta matèria */
'use strict';
(function (M) {
  const { h } = M;
  M.routes.inici = function (main) {
    const m = M.materia(M.MATERIA);
    main.append(M.pageHead(m.nom, { back: M.portal('inici'), emoji: m.e, color: m.color, sub: 'Tria què vols repassar.' }));
    main.append(h('div', { class: 'concepts' }, M.conceptesDe(m.id).map(c => {
      const d = M.me().conc[c.id];
      const total = c.nivells ? c.nivells.length : 0;
      const fets = d ? Object.values(d.nivells).filter(x => x.fet).length : 0;
      const inner = [
        h('span', { class: 'cc-e', 'aria-hidden': 'true' }, c.e),
        h('span', { class: 'cc-txt' }, h('b', { class: 'txt' }, c.nom), h('small', { class: 'muted' }, c.desc)),
        c.aviat ? h('small', { class: 'soon' }, 'Aviat')
          : h('span', { class: 'cc-prog', 'aria-label': fets + ' de ' + total + ' nivells' }, Array.from({ length: total }, (_, i) => h('i', { class: i < fets ? 'on' : '' })))
      ];
      return c.aviat
        ? h('div', { class: 'concept off', style: { '--c': c.color }, 'aria-disabled': 'true' }, inner)
        : h('a', { class: 'concept', style: { '--c': c.color }, href: M.BASE + c.href }, inner);
    })));
  };
})(window.M);
