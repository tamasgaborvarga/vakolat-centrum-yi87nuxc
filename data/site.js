import fs from 'node:fs';
const cmsNyitva = JSON.parse(fs.readFileSync(new URL('./cms/nyitvatartas.json', import.meta.url), 'utf8'));
/* Cég- és kapcsolati adatok.
   MINDEN mező a www.vakolat-centrum.hu oldalról származik.
   Forráshivatkozás a `forras` mezőkben. */

export const site = {
  nev: 'Paletta Vakolatcentrum',
  uzemelteto: 'M&M Tiszafüred Kft.',
  // helyesírás: „Minden, ami” (a régi oldalon vessző nélkül állt; 2026-10-07 javítva)
  szlogen: 'Minden, ami építés, felújítás.',
  // A régi oldal <meta description> szövege, változatlanul:
  metaLeiras:
    'Minden, ami építés, felújítás. Az építéshez, felújításhoz szükséges anyagokat, ' +
    'szerszámokat, festékeket, téglát, cserepet, hőszigetelő anyagokat megvásárolhatja üzletünkben.',
  domain: 'https://www.vakolat-centrum.hu',
  forras: 'index.html, kapcsolat.html',
};

export const ceg = {
  nev: 'M&M Tiszafüred Kft.',
  cegjegyzekszam: 'Cg.16-09-013457',
  adoszam: '23477810-2-16',
  forras: 'kapcsolat.html',
};

export const cim = {
  iranyitoszam: '5350',
  telepules: 'Tiszafüred',
  utca: 'Igari út 53/a',
  teljes: '5350 Tiszafüred, Igari út 53/a',
  // A régi kapcsolat.html Google Maps beágyazásából, változtatás nélkül:
  lat: 47.606083,
  lng: 20.762743,
  terkepUrl:
    'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d10760.124800386258' +
    '!2d20.762743!3d47.606083!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x2aaae59782adc357' +
    '!2sM+%26+M+Tiszaf%C3%BCred+Kft.!5e0!3m2!1shu!2shu!4v1548924670213',
  utvonalUrl: 'https://www.google.com/maps/dir/?api=1&destination=47.606083,20.762743',
  forras: 'kapcsolat.html (images/tfigariut53a.png + Google Maps iframe)',
};

/* Telefonszámok. A régi oldalon képen (images/telemail.png) szerepeltek.
   2026-09-24: a bolt saját Facebook-oldala (névjegy + 2026-09-11-i bejegyzés)
   a 70/318-3293-at és a 70/941-8692-t adja meg — a Facebook a legfrissebb
   forrás (megbízói döntés, 2026-09-24).
   A 59/350-822 marad: a régi oldal ÉS az Alföld Tüzép tagoldala is közli.
   A 70/608-6866 KIKERÜLT: csak a régi oldalon szerepelt, sehol máshol.
   Az első elem a fő hívószám (fejléc, gombok). */
export const elerhetoseg = {
  telefonok: [
    { cimke: 'Mobil', megjelenites: '70/318-3293', tel: '+36703183293', forras: 'régi oldal + Facebook névjegy' },
    { cimke: 'Mobil', megjelenites: '70/941-8692', tel: '+36709418692', forras: 'Google Térkép-profil (2026-10-03) + Facebook, 2026-09-11' },
    { cimke: 'Vezetékes', megjelenites: '59/350-822', tel: '+3659350822', forras: 'régi oldal' },
  ],
  email: 'paletta@vakolat-centrum.hu',
  facebook: 'https://www.facebook.com/profile.php?id=100075794713502',
  // Google Search Console HTML-tag ellenőrzőkódja (a content="…" értéke).
  // Üresen hagyva nem kerül meta tag az oldalra. Lásd CEGADATOK-ONLINE.md
  googleEllenorzes: '',
  forras: 'kapcsolat.html (telemail.png) + Facebook-oldal névjegy és bejegyzések, 2026',
};

/* Kiszállítás — a Facebook-bejegyzésekből, szó szerint:
   2026-08-11: „…valamint a kiszállítások újraindítására augusztus 24-től kerül sor."
   2026-09-11: „Saját autóinkkal, házhoz-szállításban is tudunk segíteni!"
   Körzet, díj, feltétel: NINCS forrás -> nem állítunk. */
export const szallitas = {
  allitas: 'Saját autóinkkal, házhoz-szállításban is tudunk segíteni!',
  forras: 'Facebook, 2026-09-11',
};

/* Szolgáltatás a 2026-07-15-i bejegyzésből, szó szerint:
   „Kollégáink segítenek a szükséges mennyiség kiszámításában és a megfelelő
   kiegészítők kiválasztásában." */
export const tanacsadas = {
  allitas: 'Kollégáink segítenek a szükséges mennyiség kiszámításában és a megfelelő kiegészítők kiválasztásában.',
  forras: 'Facebook, 2026-07-15',
};

export const nyitvatartas = {
  idozona: 'Europe/Budapest',
  /* Rendkívüli zárva tartás. A bolt ezeket a Facebookon jelenti be — innen
     kell ide átvezetni (tol/ig: ÉÉÉÉ-HH-NN, mindkettő zárva).
     A böngésző számol: a sáv `elore` nappal előtte jelenik meg, `ig` után
     magától eltűnik; zárva napon a „Most nyitva" jelző zárvát mutat.
     A lejártakat nem kell törölni, de lehet. */
  /* Rendkívüli zárva tartás + megjegyzés: data/cms/nyitvatartas.json (2026-12-05 óta
     az admin felületről szerkeszthető). tol/ig: ÉÉÉÉ-HH-NN, mindkettő zárva; a
     böngésző számol: a sáv `elore` nappal előtte jelenik meg, `ig` után eltűnik.
     A megjegyzés tanács, nem tényállítás (megbízói kérés, 2026-11-26). */
  ...cmsNyitva,
  elore: 14,

  napok: [
    { nap: 'Hétfő', rovid: 'H', nyit: '07:30', zar: '16:15' },
    { nap: 'Kedd', rovid: 'K', nyit: '07:30', zar: '16:15' },
    { nap: 'Szerda', rovid: 'Sze', nyit: '07:30', zar: '16:15' },
    { nap: 'Csütörtök', rovid: 'Cs', nyit: '07:30', zar: '16:15' },
    { nap: 'Péntek', rovid: 'P', nyit: '07:30', zar: '16:15' },
    { nap: 'Szombat', rovid: 'Szo', nyit: '07:30', zar: '11:45' },
    { nap: 'Vasárnap', rovid: 'V', nyit: null, zar: null },
  ],
  forras: 'kapcsolat.html',
};

/* A színkeverés a régi főoldal kiemelt eleme. A szöveg SZÓ SZERINT
   az images/szinszoveg.png feliratáról. Nem bővítjük, nem erősítjük. */
export const szinkeveres = {
  cim: 'Színkeverés',
  allitas:
    'Nemesvakolatok, kül- és beltéri falfestékek színkeverése a választott ' +
    'színre helyszínen és akár azonnal.',
  forras: 'index.html (images/szinkeveres.png, images/szinszoveg.png)',
};

/* A régi akciók oldal jelenleg NEM tartalmaz konkrét ajánlatot vagy árat —
   csak az alábbi két állandó közlést és a jogi kitételeket. */
export const akciok = {
  allandoAjanlatok: [
    'Nagy mennyiségű vásárlásoknál egyedi árképzés!',
    'Komplett házak építésénél, felújításánál kiemelt kedvezmények!',
  ],
  kiteltek: [
    'Áraink a hirdetés felmutatójának és a készlet erejéig érvényesek!',
    'Az árak az Áfát tartalmazzák!',
    'Az árváltozás jogát fenntartjuk!',
    'Az esetleges hibákért elnézést kérünk!',
  ],
  forras: 'akciok.html',
};

export const palyazatok = [
  {
    cim: 'Mikro- és kisvállalkozások támogatása a leghátrányosabb helyzetű régiókban, illetve a Szabad Vállalkozási Zónákban',
    ev: '2025',
    doc: 'ginop7.pdf',
    logo: 'image2vector.svg',
    // A 2025-11-28-i sajtóközleményből (Facebook, 2026-06-25):
    reszletek: [
      ['Projekt címe', 'Vállalkozásfejlesztés az M&M Tiszafüred Kft-nél'],
      ['Azonosító', 'GINOP_PLUSZ-1.2.4-25-2025-01061'],
      ['Támogatás', '29 989 396 Ft vissza nem térítendő'],
      ['Tervezett befejezés', '2027. 02. 28.'],
    ],
  },
  {
    cim: 'Mikro-, kis- és középvállalkozások technológiai korszerűsítése',
    ev: '2022',
    doc: 'ginop6.pdf',
    logo: 'image1vector.svg',
  },
  {
    cim: 'Technológiai korszerűsítés az M&M Tiszafüred Kft.-nél',
    ev: '2021',
    doc: 'ginop5.pdf',
    logo: 'image1vector.svg',
  },
  {
    cim: 'Mikro-, kis- és középvállalkozások technológiai korszerűsítése',
    ev: '2021',
    doc: 'ginop4.pdf',
    logo: 'image1vector.svg',
  },
  {
    cim: 'Napelemes rendszer telepítése',
    ev: '2020',
    doc: 'ginop2.pdf',
    logo: 'image1vector.svg',
  },
  {
    cim: 'Mikro-, kis- és középvállalkozások technológiai fejlesztése',
    ev: '2011',
    doc: 'ginop1.pdf',
    logo: 'image0vector.svg',
  },
];

/* Márkák. Alap: markak_partnerek.html (logók alt/title szövege).
   2026-09-24: a 2026-ban igazolt márkák előre kerültek (a kezdőlap az első
   12-t mutatja), a Viastein új. Részletek, bizonyítékszint: MARKAK-ATNEZES.md
     igazolt2026: 'fb'      — a bolt 2026-os Facebook-bejegyzése / saját fotója
                  'gyarto'  — a gyártó saját kereskedő-/partnerlistája
   kep: null -> szöveges csempe (nincs logófájl) */
export const markak = [
  { nev: 'Leier', kep: 'leier', igazolt2026: 'fb' },
  { nev: 'Viastein', kep: null, igazolt2026: 'fb' },
  { nev: 'Cat', kep: null, igazolt2026: 'fb' }, // FB 2026-10-29, megosztott Cleansberg Kft.-bejegyzés
  { nev: 'Isover', kep: 'isover', igazolt2026: 'gyarto' },
  { nev: 'Revco', kep: 'revco' },
  { nev: 'Metabo', kep: 'metabo' },
  { nev: 'Ytong', kep: 'ytong' },
  { nev: 'Wienerberger', kep: 'wienerberger' },
  { nev: 'Raab Karcher', kep: 'raabkarcher' },
  { nev: 'Euroll', kep: 'euroll' },
  { nev: 'Schiedel', kep: 'schiedel' },
  { nev: 'Knauf', kep: 'knauf' },
  { nev: 'Terranova', kep: 'terranova' },
  { nev: 'Jász-Ablak', kep: 'jaszablak' },
  { nev: 'Holcim', kep: 'holcim' },
  { nev: 'Tondach', kep: 'tondach' },
  { nev: 'Kingstone', kep: 'kingstone' },
  { nev: 'Tesa', kep: 'tesa' },
  { nev: 'Rigips', kep: 'rigips' },
  { nev: 'Köber', kep: 'kober' },
  { nev: 'Masterplast', kep: 'masterplast' },
  { nev: 'Baumit', kep: 'baumit' },
  { nev: 'Porfix', kep: 'porfix' },
];

export const partnerek = [
  { nev: 'Alföld Tüzép Hálózat', kep: 'alfoldtuzep', url: null },
  { nev: 'Linkbank Építőanyag', kep: 'linkbank', url: 'https://www.linkbank.hu/detail.php?id=50749' },
  {
    nev: 'Szakkatalógus',
    kep: null,
    url: 'http://www.szakkatalogus.hu/ceg/M__M_Tiszfüred_Kft-639020',
  },
];

/* Üzletfotók a régi galéria2 aljzatból (images/galeria/*.jpg).
   A leírások azt mondják el, ami a képen látható — nem állítanak semmi újat.
   A galeria005 kimarad: nagyrészt a fejlécfotóval azonos, és a forrásképen
   olyan kitöltősávok vannak, amelyek nem vághatók le tisztán. */
export const galeria = [
  { f: 'galeria010', alt: 'A telephely utcafronti épülete és a kerítésen elhelyezett márkatáblák', csoport: 'telephely' },
  { f: 'galeria015', alt: 'Raktárcsarnok bejárata a telephelyen', csoport: 'telephely' },
  { f: 'galeria020', alt: 'Fedett tárolóépület a telephely udvarán', csoport: 'telephely' },
  { f: 'galeria025', alt: 'A telephely udvara parkoló gépjárművekkel', csoport: 'telephely' },
  { f: 'galeria030', alt: 'Udvarrészlet a telephely szélén', csoport: 'telephely' },
  { f: 'galeria035', alt: 'A színes homlokzatú üzletépület az udvar felől', csoport: 'telephely' },
  { f: 'galeria040', alt: 'Tehergépjármű az udvaron, mögötte az üzletépület', csoport: 'telephely' },
  { f: 'galeria045', alt: 'Raktárcsarnok és raklapos árukészlet az udvaron', csoport: 'telephely' },
  { f: 'galeria050', alt: 'Kamion és rakodóterület a telephelyen', csoport: 'telephely' },
  { f: 'galeria055', alt: 'Térköves udvar tárolókonténerekkel', csoport: 'telephely' },
  { f: 'galeria060', alt: 'Udvarrészlet konténerrel és tárolt anyagokkal', csoport: 'telephely' },
  { f: 'galeria065', alt: 'Falazóelemek és térkövek raklapon a fedett tároló mellett', csoport: 'keszlet' },
  { f: 'galeria070', alt: 'Szállítójármű a telephelyen, mellette csomagolt áru', csoport: 'keszlet' },
  { f: 'galeria075', alt: 'Térkövek és falazóelemek raklapon az udvari tárolóban', csoport: 'keszlet' },
  { f: 'galeria080', alt: 'Raklapos építőanyag-készlet az udvaron', csoport: 'keszlet' },
  { f: 'galeria085', alt: 'Targonca és raklapos árukészlet rakodás közben', csoport: 'keszlet' },
  { f: 'galeria090', alt: 'Tárolt falazóelemek a telephely hátsó részén', csoport: 'keszlet' },
  { f: 'galeria095', alt: 'Fedett rakodóterület a raktárcsarnok előtt', csoport: 'telephely' },
  { f: 'galeria100', alt: 'A színes sávos homlokzatú üzletépület oldalról', csoport: 'telephely' },
  { f: 'galeria105', alt: 'Az üzlet bejárata a színes homlokzatú épületen', csoport: 'telephely' },
  { f: 'galeria110', alt: 'Az üzlettér belseje polcokkal és pultrésszel', csoport: 'uzlet' },
  { f: 'galeria115', alt: 'Kőműves- és burkolószerszámok fali kínálata', csoport: 'uzlet' },
  { f: 'galeria120', alt: 'Kiegészítők és apróáru polcsora az üzletben', csoport: 'uzlet' },
  { f: 'galeria125', alt: 'Üzletbelső polcokkal a raktár felé vezető átjáróval', csoport: 'uzlet' },
  { f: 'galeria130', alt: 'Vegyi áruk és kiegészítők polcsora', csoport: 'uzlet' },
  { f: 'galeria135', alt: 'Apróáru-rendszerezők fali tárolóban', csoport: 'uzlet' },
  { f: 'galeria140', alt: 'Kiszolgálópult az üzletben', csoport: 'uzlet' },
  { f: 'galeria145', alt: 'Kingstone termékek bemutatóállványa az üzletben', csoport: 'uzlet' },
  { f: 'galeria150', alt: 'Szerszámok és kiegészítők polcon', csoport: 'uzlet' },
  { f: 'galeria155', alt: 'Raktárpolcok dobozos árukészlettel', csoport: 'uzlet' },
  { f: 'galeria160', alt: 'Festékek és zománcok polcsora', csoport: 'uzlet' },
  { f: 'galeria165', alt: 'Festékvödrök és festékek polcon', csoport: 'uzlet' },
];
