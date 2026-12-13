/* Aprenem amb jocs 1r · configuració del compte de família (Firebase).
   És el mateix projecte de Firebase que Taules en joc: les famílies entren amb el mateix compte
   a tots els cursos, i les dades de cada curs es guarden a part (families/{uid}/cursos/1r/nens).
   Mentre "firebase" sigui null, la web funciona només en aquest aparell.
   No són contrasenyes: és normal que siguin visibles a la web. */
window.NUVOL_CONFIG = {
  firebase: {
    apiKey: 'AIzaSyDngJP6CcNKOvyjRftlssB3o2LFw_RauOM',
    authDomain: 'taules-en-joc.firebaseapp.com',
    projectId: 'taules-en-joc',
    storageBucket: 'taules-en-joc.firebasestorage.app',
    messagingSenderId: '295235751474',
    appId: '1:295235751474:web:fc70d5882978d88d43762b'
  },

  // Qui és responsable de les dades i on s'hi pot escriure (surt a la pàgina de privacitat)
  responsable: 'Sebastià Caba',
  contacte: 'correuperaia@gmail.com'
};
