/* Közös HTML-építőelemek: layout, fejléc, lábléc, ikonok.
   Semmilyen üzleti állítás nincs beledrótozva — minden a data/ modulokból jön.
   v2 (2026-09-24): egységes arculat az M&M Tiszafüred Kft. mai (Facebookon
   használt) megjelenéséhez igazítva: fekete háromszög-logó, piros akcent. */

import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { site, ceg, cim, elerhetoseg, nyitvatartas } from '../../data/site.js';

// Az /assets/* egy hétig cache-elt, ezért a tartalom-hash kényszeríti a frissítést.
const ver = (rel) => createHash('sha1')
  .update(fs.readFileSync(new URL(`../../${rel}`, import.meta.url))).digest('hex').slice(0, 10);
const CSS_V = ver('assets/css/style.css');
const JS_V = ver('assets/js/app.js');

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/* Lucide ikonok, csak a ténylegesen használtak. */
const P = (d) => `<path d="${d}"/>`;
export const icon = {
  arrow: P('M5 12h14') + P('m12 5 7 7-7 7'),
  phone: P('M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384'),
  mail: P('m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7') + '<rect x="2" y="4" width="20" height="16" rx="2"/>',
  pin: P('M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0') + '<circle cx="12" cy="10" r="3"/>',
  clock: '<circle cx="12" cy="12" r="10"/>' + P('M12 6v6l4 2'),
  route: '<circle cx="6" cy="19" r="3"/>' + P('M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15') + '<circle cx="18" cy="5" r="3"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  search: '<circle cx="11" cy="11" r="8"/>' + P('m21 21-4.3-4.3'),
  file: P('M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z') + P('M14 2v4a2 2 0 0 0 2 2h4'),
  menu: P('M4 6h16') + P('M4 12h16') + P('M4 18h16'),
  x: P('M18 6 6 18') + P('m6 6 12 12'),
  info: '<circle cx="12" cy="12" r="10"/>' + P('M12 16v-4') + P('M12 8h.01'),
  truck: P('M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2') + P('M15 18H9') + P('M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14') + '<circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  ruler: P('M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z') + P('m14.5 12.5 2-2') + P('m11.5 9.5 2-2') + P('m8.5 6.5 2-2') + P('m17.5 15.5 2-2'),
  palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/>' + P('M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2'),
  // főcsoport-ikonok (kínálati index)
  brickwall: '<rect width="18" height="18" x="3" y="3" rx="2"/>' + P('M3 9h18') + P('M3 15h18') + P('M8 3v6') + P('M16 3v6') + P('M12 9v6') + P('M8 15v6') + P('M16 15v6'),
  trowel: P('M2.5 21.5 7 8.5l8.5 8.5Z') + P('m11.5 12.5 3.5-3.5') + '<rect x="14.4" y="2.4" width="3.4" height="9" rx="1.7" transform="rotate(45 16.1 6.9)"/>', // kőműveskanál
  roller: '<rect width="16" height="6" x="2" y="2" rx="2"/>' + P('M10 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2') + '<rect width="4" height="6" x="8" y="16" rx="1"/>',
  hammer: P('m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9') + P('m18 15 4-4') + P('m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5'),
  // „Mit épít?” belépő (Lucide)
  house: P('M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8') + P('M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'),
  layers: P('M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z') + P('m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65') + P('m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65'),
  bath: P('M10 4 8 6') + P('M17 19v2') + P('M2 12h20') + P('M7 19v2') + P('M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5'),
  fence: P('M4 3 2 5v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z') + P('M6 8h4') + P('M6 18h4') + P('m12 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z') + P('M14 8h4') + P('M14 18h4') + P('m20 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z'),
  ext: P('M15 3h6v6') + P('M10 14 21 3') + P('M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'),
};

/* Az `ic` osztály adja az alapméretet; a környezeti szabályok felülírhatják. */
export const svg = (name, cls = '') =>
  `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon[name]}</svg>`;

export const NAV = [
  { href: '/termekek/', label: 'Termékek', key: 'termekek' },
  { href: '/aktualis/', label: 'Aktuális', key: 'aktualis' },
  { href: '/szinkeveres/', label: 'Színkeverés', key: 'szinkeveres' },
  { href: '/akciok/', label: 'Akciók', key: 'akciok' },
  { href: '/markak/', label: 'Márkák', key: 'markak' },
  { href: '/kapcsolat/', label: 'Kapcsolat', key: 'kapcsolat' },
];

const FOOTER_LINKS = [
  { href: '/palyazatok/', label: 'Pályázatok' },
  { href: '/adatvedelem/', label: 'Adatvédelem' },
  { href: '/sutik/', label: 'Sütik' },
];

const hoursJson = JSON.stringify(
  nyitvatartas.napok.map((d) => ({ nap: d.nap, nyit: d.nyit, zar: d.zar }))
);
/* Rendkívüli zárva tartás a kliensnek: a státuszjelző és a sáv ebből számol,
   így a statikus oldal újraépítés nélkül is helyesen vált. */
const closuresJson = JSON.stringify({
  elore: nyitvatartas.elore,
  napok: nyitvatartas.rendkivuli.map(({ tol, ig, szoveg }) => ({ tol, ig, szoveg })),
});

export const telFo = elerhetoseg.telefonok[0];
/** A nyilvánosan kiemelt számok (fejléc, lábléc) — a csak-kapcsolat számok nélkül. */
export const telKiemelt = elerhetoseg.telefonok.filter((t) => !t.csakKapcsolat);

/** Rövid nyitvatartás egy sorban: „H–P 7:30–16:15 · Szo 7:30–11:45" */
export function hoursShort() {
  const d = nyitvatartas.napok;
  const t = (s) => s.replace(/^0/, '');
  return `H–P ${t(d[0].nyit)}–${t(d[0].zar)} · Szo ${t(d[5].nyit)}–${t(d[5].zar)}`;
}

/** Újrafelhasználható nyitvatartás-táblázat. */
export function openingHours({ caption = '' } = {}) {
  const rows = nyitvatartas.napok
    .map(
      (d) => `<tr><th scope="row">${esc(d.nap)}</th><td>${
        d.nyit ? `${esc(d.nyit)}–${esc(d.zar)}` : '<span class="zarva">Zárva</span>'
      }</td></tr>`
    )
    .join('');
  return `<table class="hours">${caption ? `<caption>${esc(caption)}</caption>` : ''}<tbody>${rows}</tbody></table>`;
}

/** Eltérő nyitvatartás figyelmeztetése hívható számmal. */
export function hoursNote({ fb = false } = {}) {
  if (!nyitvatartas.megjegyzes) return ''; // az admin felületen törölhető
  return `<p class="hours-note">${esc(nyitvatartas.megjegyzes)} <a class="tel" href="tel:${esc(telFo.tel)}">${esc(telFo.megjelenites)}</a>${
    fb ? `<br>A változásokat a <a href="${esc(elerhetoseg.facebook)}" target="_blank" rel="noopener">Facebook-oldalunkon</a> is jelezzük.` : ''
  }</p>`;
}

/** „Most nyitva” jelző — az értéket a kliens számolja Europe/Budapest szerint. */
export function statusBadge() {
  return `<span class="status" data-hours='${hoursJson}' data-closures='${esc(closuresJson)}'><span class="dot"></span><span class="status-text">Nyitvatartás</span></span>`;
}

const logo = (w = 44) =>
  `<img src="/assets/img/mm-logo.png" width="${w}" height="${Math.round(w * 150 / 180)}" alt="">`;

function header(active) {
  const link = (n) =>
    `<li><a href="${n.href}"${n.key === active ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`;
  return `<div class="closure" data-closures='${esc(closuresJson)}' hidden>
 <div class="wrap closure-in">${svg('info')}<p><strong class="closure-when"></strong> <span class="closure-txt"></span></p>
  <a href="${esc(elerhetoseg.facebook)}" target="_blank" rel="noopener">Részletek a Facebookon</a></div>
</div>
<div class="topbar">
 <div class="wrap topbar-in">
  ${statusBadge()}
  <span class="tb-item tb-hide">${svg('pin')}${esc(cim.teljes)}</span>
  <span class="tb-item tb-hide">${svg('clock')}${esc(hoursShort())}</span>
  <a class="tb-item tb-right" href="mailto:${esc(elerhetoseg.email)}">${svg('mail')}${esc(elerhetoseg.email)}</a>
 </div>
</div>
<header class="hdr">
 <div class="wrap hdr-in">
  <a class="brand" href="/" aria-label="${esc(site.nev)} — kezdőlap">
   ${logo(46)}
   <span class="brand-txt">
    <span class="brand-name">Paletta Vakolatcentrum</span>
    <span class="brand-sub">${esc(ceg.nev)}</span>
   </span>
  </a>
  <nav class="nav" aria-label="Fő navigáció"><ul>${NAV.map(link).join('')}</ul></nav>
  <a class="hdr-tel" href="tel:${esc(telFo.tel)}" aria-label="Hívás: ${esc(telFo.megjelenites)}">${svg('phone')}<span>${esc(telFo.megjelenites)}</span></a>
  <a class="btn btn-red hdr-cta" href="/ajanlatkeres/"${active === 'ajanlatkeres' ? ' aria-current="page"' : ''}>Ajánlatkérés</a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Menü">
   ${svg('menu', 'm')}${svg('x', 'x')}
  </button>
 </div>
 <div class="mnav" id="mnav">
  <div class="wrap">
   <ul>${[{ href: '/', label: 'Kezdőlap', key: 'home' }, ...NAV, { href: '/galeria/', label: 'Galéria', key: 'galeria' }, { href: '/ajanlatkeres/', label: 'Ajánlatkérés', key: 'ajanlatkeres' }, { href: '/palyazatok/', label: 'Pályázatok', key: 'palyazatok' }].map(
     (n) =>
       `<li><a href="${n.href}"${n.key === active ? ' aria-current="page"' : ''}>${esc(n.label)}${svg('arrow')}</a></li>`
   ).join('')}</ul>
   <div class="m-actions">
    <a class="btn btn-red" href="tel:${esc(telFo.tel)}">${svg('phone')}Hívás: ${esc(telFo.megjelenites)}</a>
    <a class="btn btn-line" href="${esc(cim.utvonalUrl)}" target="_blank" rel="noopener">${svg('route')}Útvonaltervezés</a>
   </div>
  </div>
 </div>
</header>`;
}

function footer(cats, groups) {
  return `<footer class="ftr">
 <div class="wrap">
  <div class="ftr-top">
   <p class="f-slogan">${esc(site.szlogen)}</p>
   <div class="f-cta">
    <a class="btn btn-red" href="tel:${esc(telFo.tel)}">${svg('phone')}${esc(telFo.megjelenites)}</a>
    <a class="btn btn-dark" href="${esc(cim.utvonalUrl)}" target="_blank" rel="noopener">${svg('route')}Útvonal</a>
   </div>
  </div>
  <div class="ftr-grid">
   <div>
    <div class="f-brand">${logo(40)}<span>Paletta Vakolatcentrum<small>${esc(ceg.nev)}</small></span></div>
    <ul class="f-list">
     <li><a href="${esc(cim.utvonalUrl)}" target="_blank" rel="noopener">${esc(cim.teljes)}</a></li>
     ${telKiemelt.map((t) => `<li>${esc(t.cimke)}: <a href="tel:${esc(t.tel)}">${esc(t.megjelenites)}</a></li>`).join('')}
     <li><a href="mailto:${esc(elerhetoseg.email)}">${esc(elerhetoseg.email)}</a></li>
     <li><a href="${esc(elerhetoseg.facebook)}" target="_blank" rel="noopener">Facebook-oldalunk</a></li>
    </ul>
   </div>
   <nav aria-labelledby="f-cat">
    <h2 id="f-cat">Kínálat</h2>
    <ul class="f-list">${groups.map((g) => `<li><a href="/termekek/#${g.kulcs}">${esc(g.nev)}</a></li>`).join('')}<li><a href="/termekek/#lista">Termékek adatlappal</a></li></ul>
   </nav>
   <nav aria-labelledby="f-nav">
    <h2 id="f-nav">Oldalak</h2>
    <ul class="f-list">${NAV.slice(1)
      .map((n) => `<li><a href="${n.href}">${esc(n.label)}</a></li>`)
      .join('')}<li><a href="/galeria/">Galéria</a></li><li><a href="/ajanlatkeres/">Ajánlatkérés</a></li><li><a href="/palyazatok/">Pályázatok</a></li></ul>
   </nav>
   <div>
    <h2>Nyitvatartás</h2>
    ${openingHours()}
    ${hoursNote()}
   </div>
  </div>
  <div class="legal">
   <p>${esc(ceg.nev)} · Cégjegyzékszám: ${esc(ceg.cegjegyzekszam)} · Adószám: ${esc(ceg.adoszam)}</p>
   <ul>${FOOTER_LINKS.map((l) => `<li><a href="${l.href}">${esc(l.label)}</a></li>`).join('')}</ul>
  </div>
 </div>
</footer>`;
}

/** A találati listák csonkolnak — a meta description sose lógjon túl. */
export function fitDesc(s, max = 158) {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[,;:.\s]+$/, '') + '…';
}

/**
 * Teljes oldal összeállítása.
 * @param {object} o
 * @param {string} o.title      <title> tartalma
 * @param {string} o.desc       meta description
 * @param {string} o.path       kanonikus útvonal, pl. '/termekek/'
 * @param {string} o.active     aktív navigációs kulcs
 * @param {string} o.body       fő tartalom
 * @param {object[]} o.jsonld   structured data objektumok
 * @param {string} o.ogImage    gyökérből induló képútvonal
 * @param {object[]} o.cats     kategóriák a lábléchez
 * @param {object[]} o.groups   főcsoportok a lábléchez
 * @param {object|object[]} o.preload  opcionális LCP-kép(ek) előtöltésre: { src, srcset?, media? }
 */
export function page(o) {
  const url = site.domain + o.path;
  o = { ...o, desc: fitDesc(o.desc) };
  const og = o.ogImage || '/assets/img/telep/fatelep-1600.webp';
  const ld = (o.jsonld || [])
    .map(
      (x) =>
        `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="hu">
<head>
<meta charset="utf-8">
<script>document.documentElement.classList.add('js')</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${esc(url)}">
${elerhetoseg.googleEllenorzes ? `<meta name="google-site-verification" content="${esc(elerhetoseg.googleEllenorzes)}">` : ''}
<meta property="og:type" content="website">
<meta property="og:locale" content="hu_HU">
<meta property="og:site_name" content="${esc(site.nev)}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(site.domain + og)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/assets/img/mm-logo.png" type="image/png">
<link rel="preload" href="/assets/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/archivo-latin-ext.woff2" as="font" type="font/woff2" crossorigin>
${[].concat(o.preload || []).map((p) => `<link rel="preload" as="image" href="${esc(p.src)}"${p.srcset ? ` imagesrcset="${esc(p.srcset)}" imagesizes="${esc(p.sizes || '100vw')}"` : ''}${p.media ? ` media="${esc(p.media)}"` : ''}>`).join('\n')}
<link rel="stylesheet" href="/assets/css/style.css?v=${CSS_V}">
${ld}
</head>
<body>
<a class="skip" href="#fo">Ugrás a tartalomra</a>
${header(o.active)}
<main id="fo">
${o.body}
</main>
${footer(o.cats, o.groups)}
<script src="/assets/js/app.js?v=${JS_V}" defer></script>
</body>
</html>`;
}

/** LocalBusiness structured data — csak igazolt mezőkkel. */
export function localBusinessLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HardwareStore',
    name: site.nev,
    legalName: ceg.nev,
    slogan: site.szlogen,
    url: site.domain + '/',
    image: site.domain + '/assets/img/telep/fatelep-1600.webp',
    logo: site.domain + '/assets/img/mm-logo.png',
    telephone: telKiemelt.map((t) => t.tel),
    email: elerhetoseg.email,
    vatID: ceg.adoszam,
    sameAs: [elerhetoseg.facebook],
    address: {
      '@type': 'PostalAddress',
      streetAddress: cim.utca,
      postalCode: cim.iranyitoszam,
      addressLocality: cim.telepules,
      addressCountry: 'HU',
    },
    geo: { '@type': 'GeoCoordinates', latitude: cim.lat, longitude: cim.lng },
    openingHoursSpecification: nyitvatartas.napok
      .filter((d) => d.nyit)
      .map((d) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: {
          Hétfő: 'Monday', Kedd: 'Tuesday', Szerda: 'Wednesday', Csütörtök: 'Thursday',
          Péntek: 'Friday', Szombat: 'Saturday', Vasárnap: 'Sunday',
        }[d.nap],
        opens: d.nyit,
        closes: d.zar,
      })),
  };
}

export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: site.domain + it.path,
    })),
  };
}

export function crumbs(items) {
  const li = items
    .map((it, i) =>
      i === items.length - 1
        ? `<li aria-current="page">${esc(it.name)}</li>`
        : `<li><a href="${it.path}">${esc(it.name)}</a></li>`
    )
    .join('');
  return `<nav class="crumbs wrap" aria-label="Morzsamenü"><ol>${li}</ol></nav>`;
}

/** Egységes oldalfej minden aloldalon: morzsa + H1 + bevezető.
    Az `eyebrow` paramétert 2026-11-19 óta nem jelenítjük meg: a helyet a
    morzsamenü mondja meg, a címke csak ismételte (Unslop-kör). */
export function pageHead({ crumbItems, eyebrow, title, lead, aside = '' }) {
  return `${crumbs(crumbItems)}
<section class="phead">
 <div class="wrap phead-in">
  <div>
   <h1>${esc(title)}</h1>
   ${lead ? `<p class="lead">${lead}</p>` : ''}
  </div>
  ${aside}
 </div>
</section>`;
}
