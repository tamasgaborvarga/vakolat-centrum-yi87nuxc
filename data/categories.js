/* Termékkategóriák.
   A struktúra és MINDEN felsorolt tétel a régi termek.html-ből származik,
   az ottani sorrendben. Semmi nem lett hozzáadva vagy összevonva.

   v2 (2026-09-24): a Facebook-oldal 2026-os bejegyzéseiből igazolt tételek
   `forras` mezővel jelölve kerültek be (új: fűrészáru, kerítéskő, térkő-színek,
   kiszállítás). Minden más változatlanul a régi termek.html-ből.

   mezők
     slug        új URL-részlet
     fo          főcsoport (FOCSOPORTOK) — csak navigációs rendezés, nem állítás
     leiras      opcionális, forrással igazolt mondat(ok)
     rovid       opcionális rövid címke a kínálati indexbe (a leiras kivonata)
     nev         a régi oldal kategóriacíme
     regiHorgony a régi termek.html horgonya (visszakövethetőség)
     sulyoz      'nagy' | 'kozep' | 'kicsi'  — csak vizuális hangsúly a rácsban
     kep         { tipus: 'termek'|'galeria', f: fájlnév } vagy null,
                 ha nincs olyan valós kép, ami ezt a kategóriát mutatná
     csoportok   a régi oldal alcsoportjai (nev + tetelek + markak + termekSlugs)
*/

export const kategoriak = [
  {
    slug: 'falazoanyagok',
    fo: 'epites',
    nev: 'Falazóanyagok',
    regiHorgony: 'falazo',
    sulyoz: 'nagy',
    // 2026-10-07: galeria090 helyett — azon főleg ég és köd látszott
    kep: { tipus: 'galeria', f: 'galeria065' },
    kepAlt: 'Falazóelemek és térkövek raklapon a fedett tároló mellett',
    csoportok: [
      {
        nev: 'Téglák',
        markak: ['Leier', 'Porotherm', 'Putnoki- és Egri falazó elemek', 'Ytong'],
        tetelek: [],
        termekSlugs: [],
      },
      { nev: 'Zsalukövek', markak: [], tetelek: [], termekSlugs: [] },
      { nev: 'Pincefalazók', markak: [], tetelek: [], termekSlugs: [] },
      {
        nev: 'Kerítéskő',
        markak: [],
        tetelek: ['Leier Modern Beige-Barna kerítéskő'],
        termekSlugs: [],
        forras: 'Facebook, 2026. július 15. — „Készletről elérhető telephelyünkön!"',
      },
    ],
  },
  {
    slug: 'furesaru-epito-faanyag',
    fo: 'epites',
    nev: 'Fűrészáru, építő faanyag',
    regiHorgony: null, // a régi oldalon nem szerepelt
    rovid: 'Szlovák építő fenyő, I. osztály',
    sulyoz: 'kozep',
    kep: { tipus: 'telep', f: 'fatelep-43' },
    kepAlt: 'Fűrészáru konzolos állványokon a telephelyen, előtérben targonca',
    leiras: [
      { szoveg: 'Szlovák építő fenyő-fűrészáru: I. osztályú, szalag és körfűrésszel vágott, soronkénti hézagléccel.', forras: 'Facebook, 2026. szeptember 11.' },
    ],
    csoportok: [],
  },
  {
    slug: 'nyilaszarok',
    fo: 'epites',
    nev: 'Nyílászárók',
    regiHorgony: 'nyilas_zaro',
    sulyoz: 'kicsi',
    kep: null,
    csoportok: [],
  },
  {
    slug: 'vakolatok',
    fo: 'burkolas',
    nev: 'Vakolatok',
    regiHorgony: 'vakolo',
    sulyoz: 'nagy',
    kep: { tipus: 'termek', f: 'texturato_k_vakolat' },
    kepAlt: 'Texturato kapart díszvakolat felülete',
    csoportok: [],
  },
  {
    slug: 'festekek',
    fo: 'festes',
    nev: 'Festékek, lazúrok, hígítók',
    regiHorgony: 'festek',
    sulyoz: 'nagy',
    kep: { tipus: 'galeria', f: 'galeria165' },
    kepAlt: 'Festékek és zománcok polcsora az üzletben',
    csoportok: [
      {
        nev: 'Kül- és beltéri falfestékek',
        markak: ['Héra', 'Tilatex', 'Revco', 'Kingstone', 'Polifarbe', 'Platinum',
          'Het Classic', 'Supralux', 'Exterior'],
        tetelek: [],
        termekSlugs: [
          'magas-minosegu-belteri-falfestek',
          'oceania-egyretegu-belteri-falfestek',
          'terra-belteri-falfestek',
          'kulteri-kivalo-minosegu-falfestek',
          'silicon-kulteri-falfestek',
          'antik-color-fallazur-festek',
          'terra-homlokzatfestek',
        ],
      },
      {
        nev: 'Lábazatfestékek',
        markak: ['Akropenta'],
        tetelek: [],
        termekSlugs: ['pala-labazati-betonfestek'],
      },
      { nev: 'Zománcfestékek', markak: ['Supralux', 'Köber', 'CellColor'], tetelek: [], termekSlugs: [] },
      { nev: 'Olajfestékek', markak: ['Standolit'], tetelek: [], termekSlugs: [] },
      { nev: 'Kalapács lakkok', markak: ['Köber', 'Hammerite'], tetelek: [], termekSlugs: [] },
      { nev: 'Lazúrok', markak: ['Köber', 'Sadolin', 'Supralux', 'Revco wood-line'], tetelek: [], termekSlugs: [] },
      { nev: 'Lakkok', markak: ['Köber'], tetelek: [], termekSlugs: [] },
      {
        nev: 'Szórófestékek',
        markak: [],
        tetelek: ['Motip Wery Well benzin és olajálló szórófestékek, lakkok, akril szórófestékek'],
        termekSlugs: [],
      },
      { nev: 'Hígítók, lenolajok', markak: [], tetelek: [], termekSlugs: [] },
      {
        nev: 'Színező anyagok',
        markak: [],
        tetelek: ['porfesték, vízbázisú színezőpaszták, a color, aquacolor'],
        termekSlugs: [],
      },
      { nev: 'Car system ipari festékek', markak: [], tetelek: [], termekSlugs: [] },
      { nev: 'Alvázvédők, rücsik', markak: [], tetelek: [], termekSlugs: [] },
    ],
  },
  {
    slug: 'gipszkartonok',
    fo: 'epites',
    nev: 'Gipszkartonok',
    regiHorgony: 'gipszkarton',
    sulyoz: 'kicsi',
    kep: null,
    csoportok: [],
  },
  {
    slug: 'szigeteloanyagok',
    fo: 'epites',
    nev: 'Szigetelőanyagok',
    regiHorgony: 'szigetelo',
    sulyoz: 'kicsi',
    kep: null,
    csoportok: [],
  },
  {
    slug: 'tetofedoanyagok',
    fo: 'epites',
    nev: 'Tetőfedőanyagok',
    regiHorgony: 'teto',
    sulyoz: 'kozep',
    kep: { tipus: 'termek', f: 'tondach' },
    kepAlt: 'Tondach tetőcserép',
    csoportok: [],
  },
  {
    slug: 'ragasztok',
    fo: 'burkolas',
    nev: 'Ragasztók',
    regiHorgony: 'ragaszto',
    sulyoz: 'nagy',
    kep: { tipus: 'termek', f: 'acropol_c2_te' },
    kepAlt: 'Acropol Super flexibilis csempe- és járólap ragasztó zsákja',
    csoportok: [],
  },
  {
    slug: 'glettek-poranyagok',
    fo: 'burkolas',
    nev: 'Glettek, poranyagok',
    regiHorgony: 'glettpor',
    sulyoz: 'kozep',
    kep: { tipus: 'termek', f: 'acropol_efgh' },
    kepAlt: 'Acropol extra fehér glettelő- és hézagológipsz zsákja',
    csoportok: [],
  },
  {
    slug: 'fugazo-anyagok',
    fo: 'burkolas',
    nev: 'Fugázó anyagok',
    regiHorgony: 'fuga',
    sulyoz: 'kozep',
    kep: { tipus: 'termek', f: 'acropol_ff' },
    kepAlt: 'Acropol flexibilis fugázó anyag csomagolása',
    csoportok: [],
  },
  {
    slug: 'diszlecek-bordurok-rozettak',
    fo: 'festes',
    nev: 'Díszlécek, bordűrök, rozetták',
    regiHorgony: 'disz',
    sulyoz: 'kicsi',
    kep: null,
    csoportok: [],
  },
  {
    slug: 'falmatrica-faltetovalas',
    fo: 'festes',
    nev: 'Falmatrica és faltetoválás',
    regiHorgony: 'matrica',
    sulyoz: 'kicsi',
    kep: null,
    csoportok: [],
  },
  {
    slug: 'terburkolok-termeszetes-kovek',
    fo: 'burkolas',
    nev: 'Térburkolók, természetes kövek',
    regiHorgony: 'terburkolo',
    sulyoz: 'kozep',
    kep: { tipus: 'telep', f: 'terko-raklap' },
    kepAlt: 'Térkő fóliázott raklapon a telephelyen',
    csoportok: [
      {
        nev: 'Térkő',
        markak: [],
        tetelek: ['Sarkifény', 'Grafit', 'Caffe-latte'],
        termekSlugs: [],
        forras: 'Facebook, 2026. június 22. — színnevek a bolt bejegyzéseiből',
        szinminta: true,
      },
    ],
  },
  {
    slug: 'szerszamok',
    fo: 'eszkoz',
    nev: 'Szerszámok',
    regiHorgony: 'szerszam',
    sulyoz: 'nagy',
    kep: { tipus: 'galeria', f: 'galeria115' },
    kepAlt: 'Kőműves- és burkolószerszámok fali kínálata az üzletben',
    csoportok: [
      {
        nev: 'Kőműves, ács, burkoló szerszámok',
        markak: [],
        tetelek: ['Kalapácsok', 'simítók', 'függőónok', 'kátránykefék', 'habarcskeverők',
          'spatulák', 'kanalak', 'serpenyők', 'glettelők', 'fűrészek', 'lapátok',
          'szerszám nyelek', 'csákányok', 'sarokvakolók', 'vödrök', 'ládák', 'létrák',
          'bakok', 'védőkesztyűk', 'ceruzák', 'mérőszalagok', 'csempevágók', 'gérvágók',
          'kihúzó- és kicsapó zsinórok', 'vágókorongok', 'öles lécek', 'vízmértékek',
          'térdvédők', 'körkivágók'],
        termekSlugs: [],
      },
      {
        nev: 'Festő, tapétázó szerszámok',
        markak: [],
        tetelek: ['Lapos-, radiátor-, vonalazó- és korongecsetek', 'meszelők', 'hengerek',
          'festékedények', 'rácsok', 'keverőszárak', 'lakkozó készletek', 'vödrök',
          'teleszkópos- és hosszabbító nyelek', 'festőlétrák', 'sablonfestők', 'ollók',
          'tapéta leszedők', 'tapétázó kefék', 'kések', 'pengék', 'gipszgyaluk',
          'festőruhák', 'festőszalagok'],
        termekSlugs: [],
      },
      {
        nev: 'Takarító, tisztító, kerti eszközök',
        markak: [],
        tetelek: ['Seprűk', 'lapátok', 'partvisok', 'teher- és szemeteszsákok', 'felmosók',
          'súrolókefék', 'porolók', 'takarófóliák és -ponyvák', 'lombseprűk',
          'takaró- és hullámpapírok', 'por- és légzőmaszkok', 'betétek',
          'gyors-csatlakozók és -elosztók', 'szórófejek', 'locsolópisztolyok', 'drótkefék',
          'szivacsok', 'gumi- és védőkesztyűk', 'ásók', 'gereblyék',
          'csiszolópapírok és -vásznak', 'egérfogók', 'fűnyíró damilok',
          'metsző- és sövényvágó ollók', 'gyomlálókések', 'ágvágók és -fűrészek'],
        termekSlugs: [],
      },
      {
        nev: 'Gépek és kiegészítők',
        markak: [],
        tetelek: ['Cat® gépek és kiegészítők'],
        termekSlugs: [],
        forras: 'Facebook, 2026. október 29. (megosztott bejegyzés)',
      },
    ],
  },
  {
    slug: 'specialis-anyagok',
    fo: 'burkolas',
    nev: 'Speciális anyagok',
    regiHorgony: 'special',
    sulyoz: 'kozep',
    kep: { tipus: 'termek', f: 'acrylbond_um' },
    kepAlt: 'Acrylbond univerzális mélyalapozó vödre',
    csoportok: [],
  },
  {
    slug: 'kiegeszitok-tapetak',
    fo: 'festes',
    nev: 'Kiegészítők, tapéták',
    regiHorgony: 'tapeta',
    sulyoz: 'kozep',
    kep: { tipus: 'galeria', f: 'galeria120' },
    kepAlt: 'Kiegészítők és apróáru polcsora az üzletben',
    csoportok: [],
  },
  {
    slug: 'szallitas',
    fo: 'eszkoz',
    nev: 'Szállítás',
    regiHorgony: 'fuvar',
    rovid: 'Saját autókkal, házhoz',
    sulyoz: 'kicsi',
    kep: null,
    leiras: [
      { szoveg: 'Saját autóinkkal, házhoz-szállításban is tudunk segíteni!', forras: 'Facebook, 2026. szeptember 11.' },
    ],
    csoportok: [],
  },
];

/* Főcsoportok: a 18 kategória négy, áttekinthető blokkban. A sorrend a
   blokkon belül a kategoriak tömb sorrendje. */
export const FOCSOPORTOK = [
  { kulcs: 'epites', ikon: 'brickwall', nev: 'Építés', leiras: 'Falazás, tető, szigetelés, szárazépítés, nyílászáró, faanyag' },
  { kulcs: 'burkolas', ikon: 'trowel', nev: 'Vakolás és burkolás', leiras: 'Vakolatok, ragasztók, glettek, fugázók, térkő' },
  { kulcs: 'festes', ikon: 'roller', nev: 'Festés és dekoráció', leiras: 'Festékek, lazúrok, díszlécek, tapéták' },
  { kulcs: 'eszkoz', ikon: 'hammer', nev: 'Eszközök és szolgáltatás', leiras: 'Szerszámok, szállítás' },
];

/* Kategóriák, amelyeket a régi oldal felsorol, de tartalmat NEM közöl róluk.
   Ezeknél a részletes oldal őszinte üres állapotot mutat, nem kitalált leírást. */
export const uresKategoriak = kategoriak
  .filter((k) => k.csoportok.length === 0 && !k.leiras)
  .map((k) => k.slug);
