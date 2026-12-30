/* „Mit épít vagy újít fel?” — projekt-alapú belépő a kezdőlapon.

   CSAK NAVIGÁCIÓ: munkafajtához rendeli a meglévő kategóriákat.
   Nem állít semmit a készletről, márkáról vagy szolgáltatásról — a
   kategóriák tartalma a categories.js-ből jön, forrással. A `leiras`
   a munka leírása, nem a bolté.

   2026-10-07: a megbízó listája szerint (Új ház, Festés, Szigetelés,
   Homlokzat, Fürdőszoba, Térburkolás). A falazás az Új ház alá került. */

export const projektek = [
  {
    kulcs: 'uj-haz', ikon: 'house', nev: 'Új ház építése',
    leiras: 'Az alaptól a tetőig: falazóanyag, faanyag, tető, szigetelés, nyílászáró.',
    kategoriak: ['falazoanyagok', 'furesaru-epito-faanyag', 'tetofedoanyagok', 'szigeteloanyagok', 'nyilaszarok', 'szallitas'],
  },
  {
    kulcs: 'festes', ikon: 'roller', nev: 'Festés',
    leiras: 'Bel- és kültéri falak, fa és fém felületek — előkészítéstől a díszlécig.',
    kategoriak: ['festekek', 'glettek-poranyagok', 'kiegeszitok-tapetak', 'diszlecek-bordurok-rozettak', 'szerszamok'],
  },
  {
    kulcs: 'szigeteles', ikon: 'layers', nev: 'Szigetelés',
    leiras: 'Hő- és hangszigetelés, tetőtér, szárazépítés.',
    kategoriak: ['szigeteloanyagok', 'ragasztok', 'gipszkartonok', 'szerszamok'],
  },
  {
    kulcs: 'homlokzat', ikon: 'brickwall', nev: 'Homlokzat',
    leiras: 'Homlokzati hőszigetelés, vakolat, lábazat, homlokzatfesték.',
    kategoriak: ['szigeteloanyagok', 'ragasztok', 'vakolatok', 'specialis-anyagok', 'festekek'],
  },
  {
    kulcs: 'furdo', ikon: 'bath', nev: 'Fürdőszoba',
    leiras: 'Csempe- és járólapburkolás: alapozás, ragasztás, fugázás.',
    kategoriak: ['ragasztok', 'fugazo-anyagok', 'specialis-anyagok', 'glettek-poranyagok', 'szerszamok'],
  },
  {
    kulcs: 'terburkolas', ikon: 'fence', nev: 'Térburkolás, kerítés',
    leiras: 'Udvar, járda, kocsibeálló, kerítés — és a kerti munka eszközei.',
    kategoriak: ['terburkolok-termeszetes-kovek', 'falazoanyagok', 'szerszamok', 'szallitas'],
  },
];
