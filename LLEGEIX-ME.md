# Aprenem amb jocs 1r

Portal de petites webs per repassar el que es fa a **1r de primària**. Cada web treballa **un sol concepte**
i les sessions són curtes: per defecte **7 minuts al dia** per infant, i després surt "Prou per avui!".

Ara hi ha: **Matemàtiques › Les desenes** (del 10 al 199) i **Matemàtiques › Unitats de temps** (calendari i rellotge). Aviat: sumes, restes i altres matèries.

## Com es fa servir

- En línia: obre `index.html` (o l'adreça de GitHub Pages).
- En local: obre `index.html` amb el navegador. Per provar el mode sense connexió cal un servidor
  (per exemple `python3 -m http.server`).
- Tot es guarda al navegador de l'aparell. No hi ha comptes ni s'envia res enlloc.

## Estructura

```
index.html                    portal del curs: qui juga, matèries, àlbum, zona de pares
matematiques/index.html       pàgina de la matèria: agrupa els temes
matematiques/desenes/         un tema = una carpeta
  index.html                  la web del tema
  materials.js                palets, multibase, marcs de 10, regletes, àbac, diners, recta, taulell
  explica.js                  "Entén-ho" de cada nivell
  desenes.js                  nivells, exercicis, pràctica i memòria
  pares.js                    mòdul del tema per a la zona de pares
matematiques/unitats-temps/   calendari (nivells 1–4) i després rellotge (nivells 5–8), una sola escala
  rellotge.js                 peça del rellotge, copiada del portal de 3r (matematiques/hora/rellotge.js)
  calendari.js                dies, mesos, estacions, roda dels mesos i full d'un mes
  explica.js, unitats.js, pares.js
comu/                         part comuna a totes les webs del curs
  js/nucli.js                 dades, perfils, estrelles per matèria, àlbum, finestres, teclat, navegació
  js/cataleg.js               llista de matèries i temes (aquí s'afegeix un tema nou)
  js/temps.js                 PIN i límit de temps diari (+3 minuts amb PIN)
  js/nuvol.js, nuvol-config.js  compte de família al núvol (Firebase, compartit amb 3r)
  js/portal.js                pantalles del portal
  js/materia.js               pantalla genèrica d'una matèria
  js/pares.js                 zona de pares (part comuna; carrega el mòdul de cada tema)
  js/versio.js                número de versió i data
  css/estils.css, fonts/      estils i lletres (Andika i Playwrite ES, llicència OFL)
sw.js                         mode sense connexió per a tot el portal
```

## Còpia al núvol (compte de família)

- Opcional. Fa servir el **mateix projecte de Firebase i el mateix compte** que Taules en joc (`comu/js/nuvol-config.js`).
- Els infants de 1r es guarden a `families/{uid}/cursos/1r/nens/{id}`; els de Taules en joc continuen a `families/{uid}/nens/{id}`. No es barregen.
- `firestore.rules` conté les regles completes (3r + cursos). Cal publicar-les a Firebase > Firestore > Reglas.
- La combinació de progrés és `M.mergeProfile` (nucli.js): serveix per al núvol i per al codi d'importació.

## Euros (comu/js/euros.js)

- Monedes: 1, 2, 5, 10, 20 i 50 cèntims, 1 € i 2 €. Bitllets: 5, 10, 20, 50, 100, 200 i 500 €. Colors i mides proporcionals als reals.
- Els valors van en cèntims (`M.EUROS.dibuix(200)` = moneda de 2 €). A 1r encara no es fan servir cèntims (`M.EUROS.SENSE_CENTIMS`).
- A les desenes: el material «Diners» fa servir bitllets de 10 € i monedes d'1 € com a desenes i unitats; la pregunta «Quants euros hi ha?» i el joc «La botiga» fan servir totes les monedes i bitllets del nivell.

## Unitats de temps

- L'hora sempre amb el sistema de quarts català («un quart de quatre», «dos quarts de quatre»), mai «i quart» ni «i mitja».
  Els 4 quarts tenen sempre els mateixos colors (`M.REL.QCOLORS`), igual que a 3r.
- Ordre de Barcanova (triat per la família): dies, setmanes, mesos, estacions; després les agulles, en punt, dos quarts i quarts.
  Una sola escala de nivells (el camp `blocs` del catàleg només serveix per als títols). Els quarts, a 1r, només per conèixer-los.
- Si el rellotge de 3r millora, es pot tornar a copiar `rellotge.js` (no depèn de res més que `M.h` i `M.svg`).

## Versions publicades

- Cada fusió a main porta una etiqueta git `vX.Y.Z` (la de `comu/js/versio.js`). Per tornar enrere: un PR de revert, mai force push.

## Afegir un tema nou (per exemple, les sumes)

1. Crea la carpeta `matematiques/sumes/` amb el seu `index.html` (copia el de les desenes i canvia
   `data-concepte`, el títol i els scripts propis).
2. A `comu/js/cataleg.js`, treu `aviat: true` del tema i posa-hi `href`, `nivells` i `pares`.
3. Crea `matematiques/sumes/pares.js` i registra'l amb `M.registraPares({ id, resum, detall })`.
   La zona de pares el mostrarà sol, i el comptarà al progrés general de la matèria.
4. Afegeix els fitxers nous a la llista de `sw.js` i puja la versió a `comu/js/versio.js`.

## Criteris acordats

- Un concepte per web. Sessions curtes (7 minuts al dia per defecte; la família en pot afegir 3 amb el PIN).
- Perfils compartits per tot el curs. Estrelles separades per matèria. Àlbum d'adhesius per perfil
  (un adhesiu cada 10 estrelles, sumant totes les matèries).
- Lletra de pal per defecte; es pot triar lletra d'impremta o lligada per a cada infant. Els números
  sempre surten en lletra clara.
- Les pistes mai donen el resultat: expliquen l'estratègia i ressalten el material.
- Molta varietat de materials i maneres d'explicar-ho (com a Taules en joc).
- Sense àudio fins que arribin les webs de llengua (fonètica i comprensió oral).
- Segueix les pautes de Modern Web Guidance de Chrome (finestres `<dialog>`, mides en `rem`,
  escala de text del sistema, transicions entre pàgines, etc.).
- Cada canvi publicat: puja la versió a `comu/js/versio.js`.
