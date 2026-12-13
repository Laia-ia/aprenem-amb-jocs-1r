/* Aprenen amb jocs 1er · catàleg de conceptes (temes) de cada matèria.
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
    { id: 'sumes', mat: 'mat', nom: 'Les sumes', e: '➕', color: '#22a06b', aviat: true, desc: 'Ajuntar i afegir.' },
    { id: 'restes', mat: 'mat', nom: 'Les restes', e: '➖', color: '#e5484d', aviat: true, desc: 'Treure i comparar.' }
  ];
  M.concepte = id => M.CONCEPTES.find(c => c.id === id);
  M.conceptesDe = mat => M.CONCEPTES.filter(c => c.mat === mat);
})(window.M);
