/* Aprenem amb jocs 1r · catàleg de conceptes (temes) de cada matèria.
   Cada tema és una web pròpia (una carpeta) i només treballa una idea.
   Per afegir-ne un: una entrada aquí + la seva carpeta, amb el seu mòdul per a la zona de pares (camp "pares"). */
'use strict';
(function (M) {
  M.CONCEPTES = [
    {
      id: 'desenes', mat: 'mat', nom: 'Les desenes', e: '📦', color: '#ff8a3d',
      href: 'matematiques/desenes/index.html',
      pares: 'matematiques/desenes/pares.js', // mòdul de la zona de pares d'aquest tema
      desc: 'Fer paquets de 10 i entendre els números fins al 199.',
      nivells: [
        { n: 1, nom: 'El 10', e: '🔟', desc: '10 unitats fan 1 desena' },
        { n: 2, nom: 'Del 10 al 20', e: '🪜', desc: '1 desena i unes quantes unitats' },
        { n: 3, nom: 'Desenes senceres', e: '📦', desc: '10, 20, 30… fins al 90' },
        { n: 4, nom: 'Fins al 50', e: '🧺', desc: 'Desenes i unitats fins al 50' },
        { n: 5, nom: 'Fins al 99', e: '🎒', desc: 'Desenes i unitats fins al 99' },
        { n: 6, nom: 'El 100', e: '💯', desc: '10 desenes fan 1 centena' },
        { n: 7, nom: 'Fins al 199', e: '🚀', desc: 'Centena, desenes i unitats' }
      ]
    },
    {
      id: 'unitats-temps', mat: 'mat', nom: 'Unitats de temps', e: '⏰', color: '#5b5bd6',
      href: 'matematiques/unitats-temps/index.html',
      pares: 'matematiques/unitats-temps/pares.js',
      desc: 'Dies, setmanes, mesos i estacions; i després el rellotge: en punt, dos quarts i quarts.',
      blocs: [{ nom: 'El calendari', e: '📅', de: 1, fins: 4 }, { nom: 'El rellotge', e: '🕒', de: 5, fins: 8 }], // una sola escala, ordre de Barcanova
      nivells: [
        { n: 1, nom: 'Els dies de la setmana', e: '🗓️', desc: 'Ahir, avui i demà' },
        { n: 2, nom: 'Les setmanes', e: '📅', desc: '7 dies fan una setmana: el full del mes' },
        { n: 3, nom: 'Els mesos', e: '🎂', desc: 'Els 12 mesos de l\'any' },
        { n: 4, nom: 'Les estacions', e: '🍂', desc: 'Tardor, hivern, primavera i estiu' },
        { n: 5, nom: 'Les agulles', e: '🕒', desc: 'La curta diu l\'hora, la llarga els minuts' },
        { n: 6, nom: 'Hores en punt', e: '🕐', desc: 'Són les tres, són les quatre…' },
        { n: 7, nom: 'Dos quarts', e: '🕞', desc: 'Mitja hora: dos quarts de quatre' },
        { n: 8, nom: 'Els quarts', e: '🕓', desc: 'Un quart i tres quarts' }
      ]
    },
    { id: 'sumes', mat: 'mat', nom: 'Les sumes', e: '➕', color: '#22a06b', aviat: true, desc: 'Ajuntar i afegir.' },
    { id: 'restes', mat: 'mat', nom: 'Les restes', e: '➖', color: '#e5484d', aviat: true, desc: 'Treure i comparar.' }
  ];
  M.concepte = id => M.CONCEPTES.find(c => c.id === id);
  M.conceptesDe = mat => M.CONCEPTES.filter(c => c.mat === mat);
})(window.M);
