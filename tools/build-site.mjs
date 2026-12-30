/* Statikus oldalgenerátor — v2 (2026-09-24).
   data/ (igazolt tartalom)  ->  dist/ (kész, feltölthető oldal)
   Futtatás: node tools/build-site.mjs

   v2: egységes arculat és egyetlen képkezelési rend. A v1 sablonjai a
   _v1-archiv/ alatt maradtak meg.
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  site, ceg, cim, elerhetoseg, nyitvatartas, szinkeveres, akciok, palyazatok,
  markak, partnerek, galeria, szallitas, tanacsadas,
} from '../data/site.js';
import { kategoriak, FOCSOPORTOK } from '../data/categories.js';
import { products } from '../data/products.js';
import { bejegyzesek, terkoSzinek } from '../data/aktualis.js';
import { projektek } from '../data/projektek.js';
import {
  page as basePage, esc, svg, openingHours, hoursNote, statusBadge, localBusinessLd, breadcrumbLd,
  crumbs, fitDesc, pageHead, hoursShort, telFo, telKiemelt,
} from './lib/html.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DIST = path.join(ROOT, 'dist');

/* ------------------------------------------------------------- segédek -- */

const page = (o) => basePage({ ...o, cats: kategoriak, groups: FOCSOPORTOK });

const byCat = (slug) => products.filter((p) => p.category === slug);
const bySlug = (slug) => products.find((p) => p.slug === slug);
const catBySlug = (slug) => kategoriak.find((k) => k.slug === slug);
const productPath = (p) => `/termekek/${p.category}/${p.slug}/`;
const brandsInUse = [...new Set(products.map((p) => p.brand))].sort((a, b) => a.localeCompare(b, 'hu'));

const HONAP = ['január', 'február', 'március', 'április', 'május', 'június', 'július',
  'augusztus', 'szeptember', 'október', 'november', 'december'];
const huDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${y}. ${HONAP[m - 1]} ${d}.`;
};

/* A találati listákban a hosszú title csonkolódik — a toldalék rövidül. */
function fitTitle(main, ...suffixes) {
  for (const s of suffixes) {
    const t = s ? `${main} — ${s}` : main;
    if (t.length <= 62) return t;
  }
  return main;
}

const routes = [];
function write(routePath, html) {
  const rel = routePath === '/404.html' ? '404.html' : path.join(routePath.replace(/^\//, ''), 'index.html');
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, 'utf8');
  routes.push(routePath);
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else if (!e.name.startsWith('_')) fs.copyFileSync(s, d);
  }
}

/* Tipográfia megjelenítéskor: a gyártói adatok „0 - 1,3 mm" tartományai
   nagykötőjelet kapnak („0–1,3 mm"). A forrásadat (products.js) változatlan. */
const ty = (s) => esc(String(s ?? '').replace(/(\d)\s+-\s+(\d)/g, '$1–$2').replace(/ {2,}/g, ' '));

const prodImg = (p) => `/assets/img/products/${p.image}.webp`;
const galImg = (f, w) => `/assets/img/gallery/${f}-${w}.webp`;
const telepImg = (f, w, ext = 'webp') => `/assets/img/telep/${f}-${w}.${ext}`;
const LAZY = ' loading="lazy" decoding="async"';

/* A forrásfotók 100–200 px-esek, vegyes oldaránnyal, és háromfélét ábrázolnak
   (csomagolás / anyagminta / szkennelt prospektus). A normalize-products.py
   méri ki őket; e nélkül a megjelenített méretet a fájl pixelmérete döntené el. */
const imageMeta = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', '_image-sizes.json'), 'utf8'));
function imgAttrs(slug) {
  const m = imageMeta[slug];
  if (!m) return { kind: 'csomagolas', style: '' };
  return {
    kind: m.kind,
    style: m.kind === 'csomagolas' ? ` style="--iw:${m.w};--s:${m.scale}"` : '',
  };
}

/** Kategória fotója — CSAK valós helyszíni fotó (telep / galéria).
    Csomagolásfotó nem kerülhet kategóriafejbe: v1-ben ettől volt vegyes a rács. */
function catPhoto(k) {
  if (!k.kep) return null;
  if (k.kep.tipus === 'telep') return { src: telepImg(k.kep.f, 1200), alt: k.kepAlt || '' };
  if (k.kep.tipus === 'galeria') return { src: galImg(k.kep.f, 800), alt: k.kepAlt || '' };
  return null;
}

/** Egy kategória rövid mennyiségi jelzése a listákban. */
function catMeta(k) {
  const n = byCat(k.slug).length;
  if (n) return `${n} termék adatlappal`;
  if (k.csoportok.length) return `${k.csoportok.length} alcsoport`;
  if (k.rovid) return k.rovid;
  return 'Érdeklődjön az üzletben';
}

/* ------------------------------------------------------------ komponensek */

/** Kínálati index: négy főcsoport, bennük egyforma kategóriasorok. */
function catIndex({ headingLevel = 3, anchors = false } = {}) {
  const h = `h${headingLevel}`;
  return `<div class="cindex">${FOCSOPORTOK.map((g, gi) => {
    const items = kategoriak.filter((k) => k.fo === g.kulcs);
    return `<section class="cgroup"${anchors ? ` id="${g.kulcs}"` : ''} aria-labelledby="cg-${g.kulcs}">
     <div class="cgroup-head">
      <span class="cgroup-ic">${svg(g.ikon)}</span>
      <span class="cgroup-n">${String(gi + 1).padStart(2, '0')}</span>
      <${h} id="cg-${g.kulcs}">${esc(g.nev)}</${h}>
     </div>
     <ul class="crows">${items.map((k) => `<li><a class="crow" href="/termekek/${k.slug}/">
       <span class="crow-name">${esc(k.nev)}</span>
       <span class="crow-meta">${esc(catMeta(k))}</span>
       ${svg('arrow', 'crow-arr')}
      </a></li>`).join('')}</ul>
    </section>`;
  }).join('')}</div>`;
}

/** Termékkártya — minden kártya azonos szerkezetű. */
function prodCard(p) {
  const k = catBySlug(p.category);
  const im = imgAttrs(p.image);
  return `<a class="prod" href="${productPath(p)}">
   <span class="prod-img" data-kep="${im.kind}"><img src="${prodImg(p)}" alt="" width="320" height="240"${im.style}${LAZY}></span>
   <span class="prod-body">
    <span class="prod-brand">${esc(p.brand)}</span>
    <span class="prod-name">${esc(p.name)}</span>
    <span class="prod-cat">${esc(k ? k.nev : '')}</span>
   </span>
  </a>`;
}

/** Hír-kártya a Facebook-bejegyzésekből. */
function newsCard(b, { full = false } = {}) {
  const k = b.kategoria ? catBySlug(b.kategoria) : null;
  const href = b.link || (k ? `/termekek/${k.slug}/` : null);
  const media = b.kep
    ? `<img src="${telepImg(b.kep.f, b.kep.w, b.kep.ext)}" alt="${esc(b.kep.alt)}" width="${b.kep.w}" height="${b.kep.h}"${LAZY}>`
    : `<span class="news-ph" aria-hidden="true"><span>${esc(huDate(b.datum).replace(/ \d+\.$/, ''))}</span></span>`;
  const text = b.leiro
    ? `<p class="news-txt">${esc(b.szoveg)}</p>`
    : `<blockquote class="news-txt">„${esc(b.szoveg)}”</blockquote>`;
  return `<article class="news">
   <div class="news-media">${media}</div>
   <div class="news-body">
    <p class="news-date"><time datetime="${b.datum}">${huDate(b.datum)}</time></p>
    <${full ? 'h2' : 'h3'} class="news-h">${esc(b.cim)}</${full ? 'h2' : 'h3'}>
    ${text}
    ${full && b.kiegeszites ? `<p class="news-more">„${esc(b.kiegeszites)}”</p>` : ''}
    ${href ? `<a class="arrow-link" href="${href}">${k && !b.link ? esc(k.nev) : 'Részletek'}${svg('arrow')}</a>` : ''}
   </div>
  </article>`;
}

/** Fotós kategória-blokkok a kezdőlapon: csak azok a kategóriák, amelyekhez
    VALÓS helyszíni fotó tartozik (catPhoto) — csomagolásfotó nem. */
// az első a nagy csempe — NEM a fűrészáru, mert annak fotója a hero-ban is szerepel
const KIEMELT_KAT = ['falazoanyagok', 'furesaru-epito-faanyag', 'festekek',
  'terburkolok-termeszetes-kovek', 'szerszamok'];
function catTiles() {
  return `<div class="ctiles" data-rv-group>${KIEMELT_KAT.map(catBySlug).filter(Boolean).map((k, i) => {
    const ph = catPhoto(k);
    if (!ph) return '';
    // a nagy csempe nagyobb forrásképet kap (galéria: 1400 px)
    if (i === 0 && k.kep.tipus === 'galeria') ph.src = galImg(k.kep.f, 1400);
    return `<a class="ctile" href="/termekek/${k.slug}/">
     <span class="ctile-img"><img src="${ph.src}" alt="" width="1200" height="900"${LAZY}></span>
     <span class="ctile-body">
      <span class="ctile-name">${esc(k.nev)}</span>
      <span class="ctile-meta">${esc(catMeta(k))}</span>
     </span>
     ${svg('arrow', 'ctile-arr')}
    </a>`;
  }).join('')}</div>`;
}

/** „Mit épít?” — projektválasztó (data/projektek.js: csak navigáció).
    JS nélkül minden panel látszik egymás alatt; JS-sel ARIA-tabok
    (app.js: [data-tabs]). Egy blokk, nem hat egyforma kártya. */
function projectPicker() {
  const panel = (pr, i) => {
    const cats = pr.kategoriak.map(catBySlug).filter(Boolean);
    return `<section class="pick-panel" id="pp-${pr.kulcs}" role="tabpanel" aria-labelledby="pt-${pr.kulcs}" tabindex="0">
     <h3 class="pick-h">${esc(pr.nev)}</h3>
     <p class="pick-d">${esc(pr.leiras)}</p>
     <ul class="pick-cats">${cats.map((k) => `<li><a href="/termekek/${k.slug}/">
       <span class="pick-cat-n">${esc(k.nev)}</span>
       <span class="pick-cat-m">${esc(catMeta(k))}</span>
       ${svg('arrow')}
      </a></li>`).join('')}</ul>
     <div class="pick-help">
      <p>„${esc(tanacsadas.allitas)}”</p>
      <div class="btn-row">
       <a class="btn btn-red" href="/ajanlatkeres/?munka=${encodeURIComponent(pr.nev)}">Ajánlatot kérek${svg('arrow')}</a>
       ${callBtn('Felhívom', 'btn-line m-hide')}
      </div>
     </div>
    </section>`;
  };
  return `<div class="pick" data-tabs data-rv>
   <div class="pick-list" role="tablist" aria-label="Munkafajták">${projektek.map((pr, i) => `<button type="button" class="pick-tab" role="tab" id="pt-${pr.kulcs}" aria-controls="pp-${pr.kulcs}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>
     <span class="pick-ic">${svg(pr.ikon)}</span><span class="pick-tab-n">${esc(pr.nev)}</span>${svg('arrow', 'pick-tab-arr')}
    </button>`).join('')}</div>
   <div class="pick-panels">${projektek.map(panel).join('')}</div>
  </div>`;
}

/** Színkeverés-blokk: a szöveg a régi főoldal szó szerinti állítása.
    A színsor ILLUSZTRÁCIÓ (aria-hidden), nem színkártya és nem termék. */
const MIX_SZINEK = ['#e9dfcf', '#d9c3a1', '#c99e6b', '#a8744a', '#7d4f33',
  '#e4e2d6', '#bfc6b0', '#8e9f86', '#5f7563', '#3d4f45',
  '#dfe4e6', '#a9bcc6', '#6f8fa3', '#476679', '#2d4252',
  '#f0d9d2', '#e2a99a', '#c96f5c', '#a2463a', '#6e2f2a'];
function mixPalette() {
  const cols = [0, 1, 2, 3].map((c) => MIX_SZINEK.slice(c * 5, c * 5 + 5));
  return `<div class="pal" aria-hidden="true" data-rv-group>${cols.map((col) =>
    `<div class="pal-strip">${col.map((h) => `<span class="pal-chip" style="--c:${h}"></span>`).join('')}</div>`).join('')}</div>`;
}
function mixBand() {
  return `<section class="mixband" aria-labelledby="mix-h">
 <div class="wrap mixband-in">
  <div data-rv>
   <h2 id="mix-h">Megvan az elképzelése? Kikeverjük.</h2>
   <p class="mixband-lead">„${esc(szinkeveres.allitas)}”</p>
   <div class="btn-row">
    <a class="btn btn-red" href="/szinkeveres/">Színkeverés${svg('arrow')}</a>
    <a class="btn btn-dark" href="/termekek/festekek/">Festékek</a>
   </div>
  </div>
  ${mixPalette()}
 </div>
</section>`;
}

/** Kapcsolati adatlista (kezdőlap, kapcsolat oldal). */
function contactList({ all = false } = {}) {
  const tels = all ? elerhetoseg.telefonok : telKiemelt;
  return `<dl class="clist">
   <div><dt>Cím</dt><dd>${esc(cim.teljes)}<br><a class="clist-route" href="${esc(cim.utvonalUrl)}" target="_blank" rel="noopener">Útvonaltervezés${svg('ext', 'ic-sm')}</a></dd></div>
   <div><dt>Telefon</dt><dd>${tels.map((t) => `<a class="tel" href="tel:${esc(t.tel)}">${esc(t.megjelenites)}</a> <span class="muted">${esc(t.cimke.toLowerCase())}</span>`).join('<br>')}</dd></div>
   <div><dt>E-mail</dt><dd><a href="mailto:${esc(elerhetoseg.email)}">${esc(elerhetoseg.email)}</a></dd></div>
   <div class="clist-status"><dt>Állapot</dt><dd>${statusBadge()}</dd></div>
  </dl>`;
}

function mapEmbed() {
  return `<iframe src="${esc(cim.terkepUrl)}" title="Térkép: ${esc(ceg.nev)}, ${esc(cim.teljes)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
}

function grantCard(g) {
  return `<article class="grant">
   <div class="grant-top"><span class="grant-y">${esc(g.ev)}</span><img src="/assets/doc/${esc(g.logo)}" alt="" width="300" height="120"${LAZY}></div>
   <h2 class="grant-h">${esc(g.cim)}</h2>
   ${g.reszletek ? `<dl class="grant-dl">${g.reszletek.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
   <a class="arrow-link" href="/assets/doc/${esc(g.doc)}" target="_blank" rel="noopener">Tájékoztató (PDF)${svg('file')}</a>
  </article>`;
}

/** Márkalista: a nevek szövegként, ábécérendben, egyben (2026-11-19).
    A régi oldal kivágott logói rossz minőségűek és vegyes arculatúak voltak,
    a Kingstone-logó pedig elavult (2022 óta Meton) — ezért nincs logókép.
    Nem link: a márkáknak nincs saját oldaluk. */
const brandList = () => `<ul class="brand-list">${[...markak]
  .sort((a, b) => a.nev.localeCompare(b.nev, 'hu'))
  .map((m) => `<li>${esc(m.nev)}</li>`).join('')}</ul>`;

const secHead = (eyebrow, title, lead = '', link = null) => `<div class="sec-head" data-rv>
  <div>
   <h2>${esc(title)}</h2>
   ${lead ? `<p class="sec-lead">${lead}</p>` : ''}
  </div>
  ${link ? `<a class="arrow-link" href="${link.href}"${link.ext ? ' target="_blank" rel="noopener"' : ''}>${esc(link.t)}${svg(link.ext ? 'ext' : 'arrow')}</a>` : ''}
 </div>`;

const callBtn = (label = telFo.megjelenites, cls = 'btn-red') =>
  `<a class="btn ${cls}" href="tel:${esc(telFo.tel)}">${svg('phone')}${esc(label)}</a>`;

const quoteBtn = (label = 'Ajánlatkérés') =>
  `<a class="btn btn-line" href="/ajanlatkeres/">${svg('file')}${esc(label)}</a>`;

/* ============================================================== KEZDŐLAP = */

function homePage() {
  const kiemelt = [
    'texturato-kapart-diszvakolat',
    'oceania-egyretegu-belteri-falfestek',
    'silicon-kulteri-falfestek',
    'acropol-super-flexibilis-csemperagaszto-c2te',
    'acropol-glettelo-hezagologipsz-0-10',
    'acropol-flexibilis-fugazo-anyag',
    'acrylbond-univerzalis-melyalapozo',
    'quarctex-labazati-diszvakolat',
  ].map(bySlug).filter(Boolean).slice(0, 4); // egy sor — nem kártyafal

  // hero: a fatelep-fotó MI-vel szépített változata (megbízói döntés, 2026-10-03); a galéria az eredetit mutatja
  const heroSet = [960, 1448].map((w) => `${telepImg('hero-fatelep', w)} ${w}w`).join(', ');
  const heroSetM = [800, 1200].map((w) => `${telepImg('hero-fatelep-43', w)} ${w}w`).join(', ');
  const HERO_M = '(max-width: 900px)';

  const KINALAT_SOR = 'Falazóanyag, fűrészáru, vakolat, festék, szigetelés, burkolás és szerszám';

  const body = `
<section class="hero">
 <div class="wrap hero-grid">
  <div class="hero-txt">
   <p class="eyebrow hero-in-1"><span class="m-hide">${esc(site.nev)}&nbsp;· </span>Építőanyag ${esc(cim.telepules)}en</p>
   <h1 class="hero-in-2">Építkezéshez minden egy&nbsp;helyen.</h1>
   <p class="lead hero-in-3">${esc(KINALAT_SOR)} — az ${esc(cim.utca.replace(/ \d.*$/, ''))}i telephelyen.</p>
   <div class="btn-row hero-in-4">
    <a class="btn btn-red btn-lg" href="/termekek/">Megnézem a kínálatot${svg('arrow')}</a>
    <a class="btn btn-line btn-lg" href="/ajanlatkeres/">Ajánlatot kérek</a>
   </div>
   <p class="hero-call hero-in-4 m-hide">vagy hívjon: <a class="tel" href="tel:${esc(telFo.tel)}">${svg('phone')}${esc(telFo.megjelenites)}</a></p>
   <ul class="hero-points hero-in-5">
    <li>${svg('palette')}Színkeverés helyben</li>
    <li>${svg('ruler')}Segítség a mennyiség kiszámításában</li>
   </ul>
  </div>
  <figure class="hero-img">
   <picture>
    <source media="${HERO_M}" srcset="${heroSetM}" sizes="100vw" width="1200" height="900">
    <img src="${telepImg('hero-fatelep', 1448)}" srcset="${heroSet}" sizes="(max-width: 900px) 100vw, 60vw" alt="Fűrészáru konzolos állványokon a Paletta Vakolatcentrum telephelyén, előtérben targonca" width="1448" height="814" fetchpriority="high" decoding="async">
   </picture>
  </figure>
 </div>
</section>

<section class="facts m-hide" aria-label="Legfontosabb tudnivalók">
 <div class="wrap facts-in">
  <div class="fact">${svg('pin')}<div><p class="fact-k">Telephely</p><p class="fact-v">${esc(cim.teljes)}</p><p class="fact-s"><a href="${esc(cim.utvonalUrl)}" target="_blank" rel="noopener">Útvonaltervezés</a></p></div></div>
  <div class="fact">${svg('phone')}<div><p class="fact-k">Telefon</p><p class="fact-v"><a class="tel" href="tel:${esc(telFo.tel)}">${esc(telFo.megjelenites)}</a></p><p class="fact-s">${telKiemelt.slice(1).map((t) => `<a href="tel:${esc(t.tel)}">${esc(t.megjelenites)}</a>`).join(' · ')}</p></div></div>
  <div class="fact">${svg('clock')}<div><p class="fact-k">Nyitvatartás</p><p class="fact-v">${esc(hoursShort().split(' · ')[0])}</p><p class="fact-s">${esc(hoursShort().split(' · ')[1])} · <a href="/kapcsolat/#nyitvatartas">Heti bontás</a></p></div></div>
  <div class="fact">${svg('truck')}<div><p class="fact-k">Kiszállítás</p><p class="fact-v">Saját autókkal, házhoz</p><p class="fact-s"><a href="/termekek/szallitas/">Részletek</a></p></div></div>
 </div>
</section>

<section class="sec">
 <div class="wrap">
  ${secHead('Kezdje a munkával', 'Mit épít vagy újít fel?', 'Nem kell tudnia a termék nevét. Válassza ki a munkát — megmutatjuk, mely anyagok tartoznak hozzá.')}
  ${projectPicker()}
 </div>
</section>

<section class="sec sec-alt">
 <div class="wrap">
  ${secHead('Kínálat', 'Fedezze fel a kínálatot', `${kategoriak.length} kategória négy csoportban. Ahol a gyártó adatlapot ad, a műszaki adatok is olvashatók.`, { href: '/termekek/', t: 'Teljes kínálat' })}
  ${catTiles()}
  <details class="cindex-fold m-hide">
   <summary class="cindex-h">Minden kategória <span class="muted">(${kategoriak.length})</span></summary>
   ${catIndex()}
  </details>
 </div>
</section>

${mixBand()}

<section class="sec sec-tight">
 <div class="wrap">
  ${secHead('Termékek adatlappal', 'Válogatás a kínálatból', 'Anyagigény, kiszerelés, felhordás, száradási idő — a gyártói adatlapok szerint.', { href: '/termekek/#lista', t: 'Mind a ' + products.length + ' termék' })}
  <div class="prods" data-rv-group>${kiemelt.map(prodCard).join('')}</div>
 </div>
</section>

<section class="sec sec-alt">
 <div class="wrap">
  ${secHead('Friss a telepről', 'Érkezések, készlet, hírek', 'A Facebook-oldalunk legutóbbi bejegyzéseiből.', { href: '/aktualis/', t: 'Összes hír' })}
  <div class="news-grid" data-rv-group>${bejegyzesek.slice(0, 3).map((b) => newsCard(b)).join('')}</div>
 </div>
</section>

<section class="sec sec-tight">
 <div class="wrap">
  <div class="quote-band" data-rv>
   <div>
    <h2 class="quote-band-h">Nagyobb munkára készül?</h2>
    <p class="quote-band-t">„${esc(akciok.allandoAjanlatok[0])}”</p>
    <p class="muted">Küldje el az anyaglistát vagy a tervet — az ajánlat ez alapján készül.</p>
   </div>
   <a class="btn btn-red" href="/ajanlatkeres/">Ajánlatot kérek${svg('arrow')}</a>
  </div>
 </div>
</section>


<section class="sec sec-tight sec-alt">
 <div class="wrap">
  ${secHead('Márkák', 'Amit forgalmazunk', 'A mai készletről érdeklődjön telefonon.', { href: '/markak/', t: 'Partnerek, adatlapok' })}
  ${brandList()}
 </div>
</section>

<section class="sec">
 <div class="wrap visit">
  <div data-rv>
   <h2>Látogasson meg minket Tiszafüreden</h2>
   ${contactList()}
   <div class="btn-row">
    <a class="btn btn-red" href="${esc(cim.utvonalUrl)}" target="_blank" rel="noopener">${svg('route')}Útvonaltervezés</a>
    ${callBtn('Felhívom', 'btn-line m-hide')}
   </div>
  </div>
  <div class="visit-side" data-rv>
   <figure class="visit-fig"><img src="${galImg('galeria010', 800)}" alt="${esc(galeria.find((g) => g.f === 'galeria010').alt)}" width="800" height="600"${LAZY}></figure>
   <div class="map m-hide">${mapEmbed()}</div>
  </div>
 </div>
</section>`;

  return page({
    title: `${site.nev} — építőanyag ${cim.telepules}en`,
    desc: site.metaLeiras,
    path: '/',
    active: 'home',
    body,
    ogImage: telepImg('fatelep', 1600),
    preload: [
      { src: telepImg('hero-fatelep-43', 1200), srcset: heroSetM, media: HERO_M },
      { src: telepImg('hero-fatelep', 1448), srcset: heroSet, sizes: '60vw', media: '(min-width: 901px)' },
    ],
    jsonld: [localBusinessLd()],
  });
}

/* ========================================================= TERMÉKEK LISTA */

function catalogPage() {
  const cards = products
    .map((p) => {
      const k = catBySlug(p.category);
      const hay = [p.name, p.brand, k ? k.nev : '', p.summary, p.sheetTitle,
        ...(p.specs || []).map((s) => s.label + ' ' + s.value)].join(' ');
      return `<div data-search="${esc(hay)}" data-cat="${esc(p.category)}" data-brand="${esc(p.brand)}">${prodCard(p)}</div>`;
    })
    .join('\n');

  const catOpts = kategoriak
    .filter((k) => byCat(k.slug).length)
    .map((k) => `<option value="${esc(k.slug)}">${esc(k.nev)} (${byCat(k.slug).length})</option>`)
    .join('');
  const ci = [{ name: 'Kezdőlap', path: '/' }, { name: 'Termékek', path: '/termekek/' }];

  const body = `${pageHead({
    crumbItems: ci,
    eyebrow: 'Kínálat',
    title: 'Termékek',
    lead: `${kategoriak.length} kategória, négy csoportban. A bolt kínálata ennél szélesebb — amit itt nem talál, kérdezze telefonon.`,
  })}

<section class="sec sec-top0">
 <div class="wrap">
  ${catIndex({ headingLevel: 2, anchors: true })}
 </div>
</section>

<section class="sec sec-alt" id="lista">
 <div class="wrap">
  ${secHead('Kereshető lista', 'Termékek adatlappal', `${products.length} termékhez tartozik gyártói leírás vagy adatlap. Kereshet név, márka, kategória és a leírás szövege szerint.`)}
  <div class="filters">
   <label class="field">
    <span class="sr">Keresés a termékek között</span>
    ${svg('search')}
    <input type="search" id="q" placeholder="Keresés: pl. glett, fugázó, alapozó…" autocomplete="off">
   </label>
   <label>
    <span class="sr">Kategória szűrő</span>
    <select id="cat"><option value="">Minden kategória</option>${catOpts}</select>
   </label>
   <label>
    <span class="sr">Márka szűrő</span>
    <select id="brand"><option value="">Minden márka</option>${brandsInUse.map((b) => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}</select>
   </label>
  </div>
  <p class="result-count" data-count aria-live="polite">${products.length} termék</p>
  <div class="prods" data-prodlist>${cards}</div>
  <div class="empty" data-empty hidden>
   <h2>Nincs találat</h2>
   <p>Próbáljon rövidebb keresőszót, vagy törölje a szűrőket. Amit itt nem talál, kérdezze telefonon.</p>
   <div class="btn-row">${callBtn()}</div>
  </div>
 </div>
</section>`;

  return page({
    title: `Termékek — ${site.nev}`,
    desc: `Építőanyagok, fűrészáru, vakolatok, festékek, ragasztók, glettek és szerszámok ${cim.telepules}en. ${kategoriak.length} kategória, ${products.length} termék adatlappal.`,
    path: '/termekek/',
    active: 'termekek',
    body,
    jsonld: [breadcrumbLd(ci)],
  });
}

/* ========================================================= KATEGÓRIAOLDAL */

function categoryPage(k) {
  const own = byCat(k.slug);
  const listed = new Set(k.csoportok.flatMap((c) => c.termekSlugs));
  const loose = own.filter((p) => !listed.has(p.slug));
  const photo = catPhoto(k);
  const g = FOCSOPORTOK.find((x) => x.kulcs === k.fo);
  const ci = [
    { name: 'Kezdőlap', path: '/' },
    { name: 'Termékek', path: '/termekek/' },
    { name: k.nev, path: `/termekek/${k.slug}/` },
  ];

  const swatch = (nev) => {
    const s = terkoSzinek.find((x) => x.nev === nev);
    return s
      ? `<figure class="swatch"><img src="${telepImg(s.f, s.w)}" alt="${esc(nev)} színű térkő" width="${s.w}" height="${Math.round(s.w * 3 / 4)}"${LAZY}><figcaption>${esc(nev)}</figcaption></figure>`
      : '';
  };

  /* Alcsoportok két formában:
     - „teli": van adatlapos terméke vagy színmintája -> teljes szekció
     - minden más -> EGY tömör rácsban, kártyánként név + márkák/tételek.
     Korábban mind a 12 festék-alcsoport külön szekció volt 1–3 névvel vagy
     üresen — az oldal hosszú, üres lépcsősornak hatott. */
  const pillsOf = (c) => [...c.markak, ...c.tetelek].map((m) => `<li class="pill">${esc(m)}</li>`).join('');
  const isFull = (c) => c.szinminta || c.termekSlugs.some((x) => bySlug(x));

  const group = (c) => {
    const gp = c.termekSlugs.map(bySlug).filter(Boolean);
    const pills = pillsOf(c);
    return `<div class="sub">
     <h2 class="sub-h">${esc(c.nev)}</h2>
     ${c.szinminta
       ? `<div class="swatches">${c.tetelek.map(swatch).join('')}</div>`
       : pills ? `<ul class="pills">${pills}</ul>` : ''}
     ${gp.length ? `<div class="prods">${gp.map(prodCard).join('')}</div>` : ''}
    </div>`;
  };

  const compact = k.csoportok.filter((c) => !isFull(c));
  const compactGrid = compact.length ? `<div class="sub">
    <h2 class="sub-h">${k.csoportok.some(isFull) ? 'További alcsoportok' : 'Alcsoportok'}</h2>
    <div class="subgrid">${compact.map((c) => {
      const pills = pillsOf(c);
      return `<section class="subcard" aria-label="${esc(c.nev)}">
       <h3>${esc(c.nev)}</h3>
       ${pills ? `<ul class="pills">${pills}</ul>` : '<p class="muted">A választékról érdeklődjön telefonon.</p>'}
      </section>`;
    }).join('')}</div>
   </div>` : '';

  const leiras = (k.leiras || []).map((l) =>
    `<div class="quote"><blockquote>„${esc(l.szoveg)}”</blockquote></div>`).join('');

  const empty = !k.csoportok.length && !own.length;
  const lead = own.length
    ? `${own.length} termék adatlappal${k.csoportok.length ? `, ${k.csoportok.length} alcsoportban` : ''}.`
    : k.csoportok.length
      ? `${k.csoportok.length} alcsoport a bolt kínálatából.`
      : k.leiras ? '' : 'Az aktuális kínálatról telefonon, e-mailben vagy a telepen adunk felvilágosítást.';

  const body = `${pageHead({
    crumbItems: ci,
    eyebrow: g ? g.nev : 'Termékkategória',
    title: k.nev,
    lead: esc(lead),
    aside: photo ? `<figure class="phead-fig"><img src="${photo.src}" alt="${esc(photo.alt)}" width="1200" height="900" decoding="async"></figure>` : '',
  })}

<section class="sec sec-top0">
 <div class="wrap">
  ${leiras}
  ${k.csoportok.filter(isFull).map(group).join('')}
  ${compactGrid}
  ${loose.length ? `<div class="sub">${k.csoportok.length ? '<h2 class="sub-h">További termékek</h2>' : ''}<div class="prods">${loose.map(prodCard).join('')}</div></div>` : ''}
  <div class="ask">
   <div>
    <h2>${empty ? 'Kérdezze meg, mi van most készleten' : k.leiras && !own.length ? 'Feltételek, körzet, időpont' : 'Ár és készlet'}</h2>
    <p>${empty
      ? 'Hívjon, vagy küldje el e-mailben, mire van szüksége: méretet, mennyiséget, elképzelést. Személyesen is megnézheti a kínálatot a telepen.'
      : k.leiras && !own.length
        ? 'A részletekről telefonon vagy e-mailben egyeztetünk.'
        : 'A mai árról és készletről telefonon, e-mailben vagy személyesen adunk felvilágosítást.'}</p>
   </div>
   <div class="btn-row">
    ${callBtn()}
    ${quoteBtn()}
   </div>
  </div>
 </div>
</section>

<section class="sec sec-alt sec-tight">
 <div class="wrap">
  ${secHead('Böngészés', 'További kategóriák')}
  <ul class="pills">${kategoriak.filter((x) => x.slug !== k.slug)
    .map((x) => `<li><a class="pill" href="/termekek/${x.slug}/">${esc(x.nev)}</a></li>`).join('')}</ul>
 </div>
</section>`;

  return page({
    title: fitTitle(k.nev, site.nev, 'Vakolatcentrum'),
    desc: fitDesc(
      own.length
        ? `${k.nev}: ${own.slice(0, 4).map((p) => p.name).join(', ')}${own.length > 4 ? ' és további termékek' : ''} ${cim.telepules}en.`
        : k.leiras
          ? `${k.nev} — ${k.leiras.map((l) => l.szoveg).join(' ')} ${site.nev}, ${cim.teljes}.`
          : `${k.nev} a ${site.nev} kínálatában, ${cim.teljes}.`
    ),
    path: `/termekek/${k.slug}/`,
    active: 'termekek',
    body,
    ogImage: photo ? photo.src : undefined,
    jsonld: [breadcrumbLd(ci)],
  });
}

/* ============================================================ TERMÉKOLDAL */

function productPage(p) {
  const k = catBySlug(p.category);
  const rel = byCat(p.category).filter((x) => x.slug !== p.slug).slice(0, 4);
  const ci = [
    { name: 'Kezdőlap', path: '/' },
    { name: 'Termékek', path: '/termekek/' },
    { name: k.nev, path: `/termekek/${k.slug}/` },
    { name: p.name, path: productPath(p) },
  ];

  /* A gyártói adatsorok VÁLTOZATLAN szövege, katalógus-szerkezetbe rendezve.
     Csak csoportosítunk a címke alapján — nem írunk új mondatot. */
  const RE_USE = /^(Felhasználási terület|Alkalmazási (felület|felületek|terület)|Alkalmazható|Alkalmazás$|Javasolt alkalmazási)/;
  const RE_FEAT = /^(Főbb jellemzői|Tulajdonságo?k?|Anyagösszetétel|Színválaszték|Festhető|Vegyi hatás)/;
  const RE_KEY = /^(Kiszerelés|Anyagigény|Anyagszükséglet|Kiadósság|Száradási idő)$/;
  const useRows = p.specs.filter((x) => RE_USE.test(x.label));
  const featRows = p.specs.filter((x) => RE_FEAT.test(x.label));
  const keyRows = p.specs.filter((x) => RE_KEY.test(x.label) && x.value.length <= 140).slice(0, 3);
  // a felül kiemelt gyorsadatok a táblában nem ismétlődnek
  const techRows = p.specs.filter((x) => !useRows.includes(x) && !featRows.includes(x) && !keyRows.includes(x));
  const dl = (rows) => `<dl class="specs">${rows.map((x) => `<div><dt>${esc(x.label)}</dt><dd>${ty(x.value)}</dd></div>`).join('')}</dl>`;
  const prose = (rows) => rows.map((x) => `<div class="pdp-prose">${rows.length > 1 ? `<h3>${esc(x.label)}</h3>` : ''}<p>${ty(x.value)}</p></div>`).join('');

  const parts = [];
  if (useRows.length) parts.push({ id: 'mire', t: 'Mire használható?', html: prose(useRows) });
  if (featRows.length) parts.push({ id: 'tulajdonsagok', t: 'Fő tulajdonságok', html: prose(featRows) });
  const techHtml = [
    techRows.length ? dl(techRows) : '',
    p.dilution && p.dilution.length
      ? `<h3 class="spec-h3">Javasolt hígítási arány 20&nbsp;°C-on</h3>
       <div class="table-scroll"><table class="mixtable">
        <thead><tr><th scope="col">Felhasználás</th><th scope="col">Alapanyag</th><th scope="col">Víz</th></tr></thead>
        <tbody>${p.dilution.map((r) => `<tr><td>${ty(r.use)}</td><td>${ty(r.base)}</td><td>${ty(r.water)}</td></tr>`).join('')}</tbody>
       </table></div>` : '',
    p.extras && p.extras.length ? `<h3 class="spec-h3">További tudnivalók</h3><div class="extras">${p.extras.map((x) => `<p>${ty(x)}</p>`).join('')}</div>` : '',
    p.doc ? `<a class="doc" href="/assets/doc/${esc(p.doc)}" target="_blank" rel="noopener">
        ${svg('file')}<span><span class="doc-t">Termékismertető</span><span class="doc-m">PDF megnyitása új lapon</span></span>
       </a>` : '',
  ].join('');
  if (techHtml.trim()) parts.push({ id: 'muszaki', t: 'Műszaki adatok', html: techHtml });

  const quoteHref = `/ajanlatkeres/?termek=${encodeURIComponent(p.name)}`;
  parts.push({ id: 'elerhetoseg', t: 'Elérhetőség', html: `<div class="avail">
    <div class="avail-row">${svg('pin')}<div><p class="avail-k">Telephely</p><p>${esc(cim.teljes)} · <a href="${esc(cim.utvonalUrl)}" target="_blank" rel="noopener">Útvonaltervezés</a></p></div></div>
    <div class="avail-row">${svg('clock')}<div><p class="avail-k">Nyitvatartás</p><p>${statusBadge()}<br><span class="muted">${esc(hoursShort())}</span></p>${hoursNote()}</div></div>
    <div class="avail-row">${svg('info')}<div><p class="avail-k">Ár és készlet</p><p>A mai árról, készletről és kiszerelésről telefonon, e-mailben vagy a telepen adunk felvilágosítást.</p></div></div>
   </div>` });

  const notes = p.notes && p.notes.length
    ? `<details class="fold"><summary>Gyártói tájékoztatás és felelősségi kitétel</summary>
       <div class="fold-body">${p.notes.map((n) => `<p>${esc(n)}</p>`).join('')}</div></details>`
    : '';

  const noData = !p.specs.length && !p.summary;

  const body = `${crumbs(ci)}
<section class="sec sec-pdp">
 <div class="wrap pdp">
  <div class="pdp-media">
   <figure class="pdp-fig" data-kep="${imgAttrs(p.image).kind}">
    <img src="${prodImg(p)}" alt="${esc(p.name)}" width="640" height="480" fetchpriority="high" decoding="async">
   </figure>
   <p class="pdp-note">A kép a gyártói csomagolást mutatja.</p>
  </div>
  <div class="pdp-main">
   <p class="eyebrow"><a href="/termekek/${k.slug}/">${esc(k.nev)}</a><span class="eyebrow-sep">·</span>${esc(p.brand)}</p>
   <h1>${esc(p.name)}</h1>
   ${p.summary ? `<p class="lead">${ty(p.summary)}</p>` : ''}
   ${noData ? `<p class="notice">A gyártói ismertető PDF-ben érhető el, a részletekről az üzletben adunk felvilágosítást.</p>` : ''}
   ${keyRows.length ? `<dl class="keyfacts">${keyRows.map((x) => `<div><dt>${esc(x.label)}</dt><dd>${ty(x.value)}</dd></div>`).join('')}</dl>` : ''}
   <div class="btn-row pdp-cta">
    <a class="btn btn-red" href="${quoteHref}">${svg('file')}Ajánlatot kérek</a>
    ${callBtn('Érdeklődés telefonon', 'btn-line')}
   </div>
   <p class="pdp-mail"><a href="mailto:${esc(elerhetoseg.email)}?subject=${encodeURIComponent('Érdeklődés: ' + p.name)}">${svg('mail')}Kérdés e-mailben</a></p>
   ${parts.length > 1 ? `<nav class="pdp-toc" aria-label="Tartalom"><ul>${parts.map((x) => `<li><a href="#${x.id}">${esc(x.t)}</a></li>`).join('')}</ul></nav>` : ''}
   ${parts.map((x) => `<section class="pdp-sec" id="${x.id}" aria-labelledby="${x.id}-h"><h2 class="spec-h" id="${x.id}-h">${esc(x.t)}</h2>${x.html}</section>`).join('')}
   ${notes}
  </div>
 </div>
</section>

${rel.length ? `<section class="sec sec-alt sec-tight">
 <div class="wrap">
  ${secHead(k.nev, 'Kapcsolódó termékek', '', { href: `/termekek/${k.slug}/`, t: 'Kategória megtekintése' })}
  <div class="prods" data-rv-group>${rel.map(prodCard).join('')}</div>
 </div>
</section>` : ''}`;

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    image: site.domain + prodImg(p),
    category: k.nev,
    brand: { '@type': 'Brand', name: p.brand },
  };
  if (p.summary) ld.description = p.summary;

  return page({
    title: fitTitle(p.name, `${p.brand} · ${site.nev}`, site.nev, p.brand),
    desc: fitDesc(
      p.summary
        ? `${p.name} (${p.brand}). ${p.summary}`
        : `${p.name} — ${p.brand}. Kapható a ${site.nev} üzletében, ${cim.teljes}.`
    ),
    path: productPath(p),
    active: 'termekek',
    body,
    ogImage: prodImg(p),
    jsonld: [ld, breadcrumbLd(ci)],
  });
}

/* ============================================================ AKTUÁLIS    */

function newsPage() {
  const ci = [{ name: 'Kezdőlap', path: '/' }, { name: 'Aktuális', path: '/aktualis/' }];
  const body = `${pageHead({
    crumbItems: ci,
    eyebrow: 'Friss a telepről',
    title: 'Aktuális',
    lead: 'Bejegyzések a Facebook-oldalunkról. Az ár- és készletinformációért keressen minket.',
    aside: `<a class="btn btn-line" href="${esc(elerhetoseg.facebook)}" target="_blank" rel="noopener">${svg('ext')}Facebook-oldalunk</a>`,
  })}

<section class="sec sec-top0">
 <div class="wrap">
  <div class="news-list">${bejegyzesek.map((b) => newsCard(b, { full: true })).join('')}</div>
 </div>
</section>`;

  return page({
    title: `Aktuális — ${site.nev}`,
    desc: `Friss hírek a ${site.nev} telephelyéről: ${bejegyzesek.slice(0, 3).map((b) => b.cim).join(', ')}.`,
    path: '/aktualis/',
    active: 'aktualis',
    body,
    jsonld: [breadcrumbLd(ci)],
  });
}

/* ========================================================== SZÍNKEVERÉS  */

function mixPage() {
  /* A színekre vonatkozó mondatok VALÓS termékadatlapokból származnak. */
  const idezetek = products
    .flatMap((p) => {
      const all = [p.summary, ...(p.specs || []).map((s) => s.value), ...(p.extras || [])];
      for (const t of all) {
        if (t && /szín(kártya|ben|árnyalat)/i.test(t) && t.length < 320) return [{ p, t }];
      }
      return [];
    })
    .slice(0, 6);
  const ci = [{ name: 'Kezdőlap', path: '/' }, { name: 'Színkeverés', path: '/szinkeveres/' }];

  const body = `${pageHead({
    crumbItems: ci,
    eyebrow: 'Szolgáltatás',
    title: szinkeveres.cim,
    lead: `„${esc(szinkeveres.allitas)}”`,
    aside: `<div class="phead-pal">${mixPalette()}</div>`,
  })}

<section class="sec sec-top0">
 <div class="wrap mix">
  <div class="prose">
   <h2>Mire vonatkozik</h2>
   <p>A színkeverés a nemesvakolatokra, valamint a kül- és beltéri falfestékekre vonatkozik. A kikeverés helyben, az üzletben történik.</p>
   <h2>Kérdése van egy adott színnel kapcsolatban?</h2>
   <p>Hogy egy adott anyag milyen színben és milyen határidővel keverhető ki, arra telefonon vagy az üzletben tudunk pontos választ adni.</p>
   <div class="btn-row">
    ${callBtn()}
    <a class="btn btn-line" href="/termekek/festekek/">${svg('grid')}Festékek</a>
   </div>
  </div>
  <div>
   <h2 class="sub-h">Amit a termékadatlapok mondanak a színekről</h2>
   <p class="muted">Szó szerint a gyártói termékismertetőkből.</p>
   <div class="quotes">${idezetek.map((i) => `<div class="quote">
     <blockquote>${esc(i.t)}</blockquote>
     <a class="arrow-link" href="${productPath(i.p)}">${esc(i.p.name)}${svg('arrow')}</a>
    </div>`).join('')}</div>
  </div>
 </div>
</section>`;

  return page({
    title: `Színkeverés — ${site.nev}`,
    desc: szinkeveres.allitas,
    path: '/szinkeveres/',
    active: 'szinkeveres',
    body,
    jsonld: [breadcrumbLd(ci)],
  });
}

/* ============================================================== AKCIÓK    */

function offersPage() {
  const ci = [{ name: 'Kezdőlap', path: '/' }, { name: 'Akciók', path: '/akciok/' }];
  const body = `${pageHead({ crumbItems: ci, eyebrow: 'Ajánlatok', title: 'Akciók' })}

<section class="sec sec-top0">
 <div class="wrap">
  <div class="offers">
   ${akciok.allandoAjanlatok.map((a) => `<p class="offer">${esc(a)}</p>`).join('')}
  </div>
  <div class="ask">
   <div>
    <h2>Egyedi árat kérne?</h2>
    <p>Küldje el az anyaglistát, vagy kérdezze telefonon az éppen érvényes ajánlatokat.</p>
   </div>
   <div class="btn-row">
    ${callBtn()}
    ${quoteBtn()}
   </div>
  </div>
  <ul class="terms">${akciok.kiteltek.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
 </div>
</section>`;

  return page({
    title: `Akciók — ${site.nev}`,
    desc: akciok.allandoAjanlatok.join(' '),
    path: '/akciok/',
    active: 'akciok',
    body,
    jsonld: [breadcrumbLd(ci)],
  });
}

/* ============================================================== MÁRKÁK    */

function brandsPage() {
  const ci = [{ name: 'Kezdőlap', path: '/' }, { name: 'Márkák', path: '/markak/' }];
  const body = `${pageHead({
    crumbItems: ci,
    eyebrow: 'Márkák és partnerek',
    title: 'Márkák',
    lead: 'Gyártók, amelyek termékeit forgalmazzuk. A pontos, mai kínálatról érdeklődjön telefonon.',
  })}

<section class="sec sec-top0">
 <div class="wrap">
  ${brandList()}
 </div>
</section>

<section class="sec sec-alt sec-tight">
 <div class="wrap">
  ${secHead('Termékadatlapok', 'Márkák a bemutatott termékeknél')}
  <ul class="pills">${brandsInUse.map((b) => `<li><a class="pill" href="/termekek/?marka=${encodeURIComponent(b)}#lista">${esc(b)} <span class="pill-n">${products.filter((p) => p.brand === b).length}</span></a></li>`).join('')}</ul>
 </div>
</section>

<section class="sec sec-tight">
 <div class="wrap">
  ${secHead('Partnerek', 'Hálózat és katalógusok')}
  <ul class="partners">${partnerek.map((p) => `<li>${p.url
    ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.nev)}${svg('ext')}</a>`
    : `<span>${esc(p.nev)}</span>`}</li>`).join('')}</ul>
 </div>
</section>`;

  return page({
    title: `Márkák és partnerek — Vakolatcentrum`,
    desc: `A ${site.nev} kínálatában szereplő márkák: ${markak.slice(0, 10).map((m) => m.nev).join(', ')} és további gyártók.`,
    path: '/markak/',
    active: 'markak',
    body,
    jsonld: [breadcrumbLd(ci)],
  });
}

/* ========================================================= AJÁNLATKÉRÉS */

function quotePage() {
  const ci = [{ name: 'Kezdőlap', path: '/' }, { name: 'Ajánlatkérés', path: '/ajanlatkeres/' }];
  /* 2026-11-26: űrlap helyett csak az e-mail-cím (megbízói kérés: „az űrlap
     csak +1 macera"). A ?termek= / ?munka= paramétert a kliens a levél
     tárgyába teszi. */
  const mailto = `mailto:${elerhetoseg.email}?subject=${encodeURIComponent('Ajánlatkérés')}`;
  const body = `${pageHead({
    crumbItems: ci,
    eyebrow: 'Ajánlatkérés',
    title: 'Küldje el az anyaglistát',
    lead: akciok.allandoAjanlatok.map((a) => esc(a.replace(/!$/, '.'))).join(' '),
  })}

<section class="sec sec-top0">
 <div class="wrap">
  <div class="qpanels">
   <div class="qpanel">
    <div class="qpanel-top"><span class="qpanel-ic">${svg('mail')}</span><h2 class="qpanel-h">E-mailben</h2></div>
    <p class="qpanel-v"><a href="${esc(mailto)}" data-mailto>${esc(elerhetoseg.email)}</a></p>
    <p class="qpanel-d">Anyaglistát, kérdést, bármit elküldhet. Mennyiség és méret nélkül is írhat.</p>
    <dl class="qpanel-dl">
     <div><dt>Példa</dt><dd>40 m² térkő, szürke; 12 raklap falazóblokk</dd></div>
     <div><dt>Csatolmány</dt><dd>Tervrajz, fotó</dd></div>
     <div><dt>Kiszállításhoz</dt><dd>Település és telefonszám</dd></div>
    </dl>
    <a class="btn btn-red qpanel-btn" href="${esc(mailto)}" data-mailto>${svg('mail')}E-mail írása</a>
   </div>
   <div class="qpanel">
    <div class="qpanel-top"><span class="qpanel-ic">${svg('phone')}</span><h2 class="qpanel-h">Telefonon</h2></div>
    <p class="qpanel-v"><a class="tel" href="tel:${esc(telFo.tel)}">${esc(telFo.megjelenites)}</a></p>
    <p class="qpanel-d">A nagyobb rendeléseket sokszor gyorsabb élőszóban egyeztetni.</p>
    <dl class="qpanel-dl">
     ${telKiemelt.slice(1).map((t) => `<div><dt>${esc(t.cimke)}</dt><dd><a class="tel" href="tel:${esc(t.tel)}">${esc(t.megjelenites)}</a></dd></div>`).join('')}
     <div><dt>Most</dt><dd>${statusBadge()}</dd></div>
    </dl>
    <a class="btn btn-line qpanel-btn" href="tel:${esc(telFo.tel)}">${svg('phone')}Hívás</a>
   </div>
  </div>
  <dl class="qfacts">
   <div><dt>${svg('pin')}Telephely</dt><dd>${esc(cim.teljes)}<br><a href="${esc(cim.utvonalUrl)}" target="_blank" rel="noopener">Útvonaltervezés</a></dd></div>
   <div><dt>${svg('clock')}Nyitvatartás</dt><dd>${esc(hoursShort())}<br><a href="/kapcsolat/#nyitvatartas">Heti bontás</a></dd></div>
   <div><dt>${svg('truck')}Kiszállítás</dt><dd>${esc(szallitas.allitas.replace(/!$/, '.'))}</dd></div>
  </dl>
 </div>
</section>`;

  return page({
    title: `Ajánlatkérés — ${site.nev}`,
    desc: `Anyaglista vagy terv alapján egyedi ajánlat a ${site.nev}tól. ${akciok.allandoAjanlatok.join(' ')}`,
    path: '/ajanlatkeres/',
    active: 'ajanlatkeres',
    body,
    jsonld: [breadcrumbLd(ci)],
  });
}

/* ============================================================= GALÉRIA    */

function galleryPage() {
  const ci = [{ name: 'Kezdőlap', path: '/' }, { name: 'Galéria', path: '/galeria/' }];
  const friss = [
    { thumb: telepImg('fatelep-43', 720), full: telepImg('fatelep', 2048), alt: 'Fűrészáru konzolos állványokon a telephelyen, előtérben targonca' },
    { thumb: telepImg('terko-raklap', 720), full: telepImg('terko-raklap', 1200), alt: 'Térkő fóliázott raklapon a telephelyen' },
    { thumb: telepImg('terko-kozeli', 720), full: telepImg('terko-kozeli', 1200), alt: 'Térkő közelről, a raklap oldala' },
  ];
  const regi = galeria.map((g) => ({ thumb: galImg(g.f, 400), full: galImg(g.f, 1400), alt: g.alt }));
  const tile = (g) => `<button type="button" data-full="${g.full}" data-alt="${esc(g.alt)}">
     <img src="${g.thumb}" alt="${esc(g.alt)}" width="400" height="300"${LAZY}>
    </button>`;

  const body = `${pageHead({
    crumbItems: ci,
    eyebrow: 'Galéria',
    title: 'Az üzlet és a telephely',
    lead: `${friss.length + regi.length} valós fotó: a telep ma, az üzlettér, a raktár és az udvari készlet.`,
  })}

<section class="sec sec-top0" data-gallery>
 <div class="wrap">
  <h2 class="sub-h">A telep ma <span class="muted">— 2026</span></h2>
  <div class="gal gal-lead">${friss.map(tile).join('')}</div>
  <h2 class="sub-h">Üzlet és raktár</h2>
  <div class="gal">${regi.map(tile).join('')}</div>
 </div>
</section>

<dialog class="lb" aria-label="Nagyított kép">
 <div class="lb-bar">
  <button type="button" data-prev aria-label="Előző kép">&#8592;</button>
  <span data-pos></span>
  <button type="button" data-next aria-label="Következő kép">&#8594;</button>
  <button type="button" data-close aria-label="Bezárás">&#10005;</button>
 </div>
 <img src="" alt="" width="1400" height="1000">
 <p class="lb-cap" data-cap></p>
</dialog>`;

  return page({
    title: `Galéria — ${site.nev}`,
    desc: `Fotók a ${site.nev} üzletéről és telephelyéről, ${cim.teljes}.`,
    path: '/galeria/',
    active: 'galeria',
    body,
    ogImage: telepImg('fatelep', 1600),
    jsonld: [breadcrumbLd(ci)],
  });
}

/* =========================================================== PÁLYÁZATOK   */

function grantsPage() {
  const ci = [{ name: 'Kezdőlap', path: '/' }, { name: 'Pályázatok', path: '/palyazatok/' }];
  const body = `${pageHead({
    crumbItems: ci,
    eyebrow: 'Támogatások',
    title: 'Pályázatok',
    lead: 'A megvalósult és folyamatban lévő fejlesztések tájékoztatói, PDF-ben.',
  })}

<section class="sec sec-top0">
 <div class="wrap">
  <div class="grants">${palyazatok.map(grantCard).join('')}</div>
 </div>
</section>`;

  return page({
    title: `Pályázatok — ${ceg.nev}`,
    desc: `A ${ceg.nev} támogatott fejlesztéseinek tájékoztatói, köztük a GINOP Plusz vállalkozásfejlesztési projekt.`,
    path: '/palyazatok/',
    active: 'palyazatok',
    body,
    jsonld: [breadcrumbLd(ci)],
  });
}

/* ============================================================ KAPCSOLAT   */

function contactPage() {
  const ci = [{ name: 'Kezdőlap', path: '/' }, { name: 'Kapcsolat', path: '/kapcsolat/' }];
  const body = `${pageHead({
    crumbItems: ci,
    eyebrow: 'Kapcsolat',
    title: 'Keressen minket',
    lead: 'Hívjon, írjon, vagy jöjjön el a telepre.',
  })}

<section class="sec sec-top0">
 <div class="wrap contact">
  <div class="contact-main">
   <h2 class="sub-h">Elérhetőség</h2>
   ${contactList({ all: true })}
   <div class="btn-row">
    <a class="btn btn-red" href="${esc(cim.utvonalUrl)}" target="_blank" rel="noopener">${svg('route')}Útvonaltervezés</a>
    <a class="btn btn-line" href="tel:${esc(telFo.tel)}">${svg('phone')}Hívás</a>
   </div>
   <h2 class="sub-h" id="nyitvatartas">Nyitvatartás</h2>
   ${openingHours()}
   ${hoursNote({ fb: true })}
  </div>
  <div class="contact-side">
   <div class="map">${mapEmbed()}</div>
   <h2 class="sub-h">Vásárlás és szállítás</h2>
   <p>A weboldalon nincs online rendelés; a vásárlás az üzletben történik. Kiszállításról telefonon egyeztethet — „${esc(szallitas.allitas)}”</p>
   <p><a class="arrow-link" href="/ajanlatkeres/">Anyaglista küldése ajánlatkéréshez${svg('arrow')}</a></p>
   <h2 class="sub-h">Cégadatok</h2>
   <dl class="clist clist-sm">
    <div><dt>Cégnév</dt><dd>${esc(ceg.nev)}</dd></div>
    <div><dt>Cégjegyzékszám</dt><dd>${esc(ceg.cegjegyzekszam)}</dd></div>
    <div><dt>Adószám</dt><dd>${esc(ceg.adoszam)}</dd></div>
    <div><dt>Székhely</dt><dd>${esc(cim.teljes)}</dd></div>
   </dl>
  </div>
 </div>
</section>`;

  return page({
    title: `Kapcsolat — ${site.nev}, ${cim.telepules}`,
    desc: `${ceg.nev}, ${cim.teljes}. Telefon: ${telFo.megjelenites}. Nyitvatartás: ${hoursShort()}.`,
    path: '/kapcsolat/',
    active: 'kapcsolat',
    body,
    jsonld: [localBusinessLd(), breadcrumbLd(ci)],
  });
}

/* ================================================================ JOGI     */

/* Csak az oldal tényleges működését írja le (nincs űrlap, süti, mérőkód; a térkép
   Google-beágyazás). A végleges jogi tájékoztatót a cég adja meg élesítés előtt —
   ezt az oldalon NEM jelöljük (megbízói kérés, 2026-11-26). */
const jogiTerkep = '<h2>Google Térkép</h2><p>A kezdőlapon és a kapcsolat oldalon beágyazott Google Térkép látható. Betöltésekor a böngésző a Google kiszolgálóihoz kapcsolódik, és a Google saját sütiket használhat.</p>';
const jogiReszek = {
  adatvedelem: '<h2>Milyen adatot kér az oldal?</h2><p>A weboldalon nincs regisztráció, kitöltendő űrlap és online vásárlás. Ha e-mailt ír vagy telefonál, azokat az adatokat kapjuk meg, amelyeket Ön megad.</p>' + jogiTerkep,
  sutik: '<h2>Saját sütik</h2><p>A weboldal nem helyez el saját sütit, és nem használ látogatottságmérőt vagy hirdetési követőkódot.</p>' + jogiTerkep,
};

function legalPage(slug, title, intro) {
  const reszek = jogiReszek[slug];
  const ci = [{ name: 'Kezdőlap', path: '/' }, { name: title, path: `/${slug}/` }];
  const body = `${pageHead({ crumbItems: ci, eyebrow: 'Jogi tudnivalók', title, lead: esc(intro) })}
<section class="sec sec-top0">
 <div class="wrap prose">
  <h2>Az oldal üzemeltetője</h2>
  <p>${esc(ceg.nev)} (cégjegyzékszám: <span style="white-space:nowrap">${esc(ceg.cegjegyzekszam)}</span>, adószám: <span style="white-space:nowrap">${esc(ceg.adoszam)}</span>), székhely és üzlet: ${esc(cim.teljes)}.</p>
  ${reszek}
  <h2>Kérdése van?</h2>
  <p>Írjon vagy hívjon minket: <a style="white-space:nowrap" href="mailto:${esc(elerhetoseg.email)}">${esc(elerhetoseg.email)}</a>, telefon: <a style="white-space:nowrap" href="tel:${esc(telFo.tel)}">${esc(telFo.megjelenites)}</a>.</p>
 </div>
</section>`;

  return page({ title: `${title} — ${site.nev}`, desc: intro, path: `/${slug}/`, active: '', body });
}

function notFoundPage() {
  const body = `<section class="sec">
 <div class="wrap nf">
  <p class="eyebrow">404</p>
  <h1>Ez az oldal nincs meg</h1>
  <p class="lead">Lehet, hogy elírás történt a címben, vagy az oldal átkerült máshová.</p>
  <div class="btn-row">
   <a class="btn btn-red" href="/termekek/">${svg('grid')}Termékek</a>
   <a class="btn btn-line" href="/">Kezdőlap</a>
  </div>
 </div>
</section>`;
  return page({ title: `Nincs ilyen oldal — ${site.nev}`, desc: 'A keresett oldal nem található.', path: '/404.html', active: '', body });
}

/* ================================================================= BUILD  */

function build() {
  // Csak a tartalmat ürítjük, magát a dist/ mappát nem: Windowson egy futó
  // előnézeti szerver fogva tarthatja a könyvtárat, és a build elhasalna.
  fs.mkdirSync(DIST, { recursive: true });
  for (const e of fs.readdirSync(DIST)) {
    fs.rmSync(path.join(DIST, e), { recursive: true, force: true, maxRetries: 5, retryDelay: 120 });
  }

  write('/', homePage());
  write('/termekek/', catalogPage());
  for (const k of kategoriak) write(`/termekek/${k.slug}/`, categoryPage(k));
  for (const p of products) write(productPath(p), productPage(p));
  write('/aktualis/', newsPage());
  write('/szinkeveres/', mixPage());
  write('/akciok/', offersPage());
  write('/ajanlatkeres/', quotePage());
  write('/markak/', brandsPage());
  write('/galeria/', galleryPage());
  write('/palyazatok/', grantsPage());
  write('/kapcsolat/', contactPage());
  write('/adatvedelem/', legalPage('adatvedelem', 'Adatvédelmi tájékoztató',
    'Tájékoztató a weboldal működésével kapcsolatos adatkezelésről.'));
  write('/sutik/', legalPage('sutik', 'Sütikről szóló tájékoztató',
    'Tájékoztató a Paletta Vakolatcentrum weboldalán használt sütikről.'));
  write('/404.html', notFoundPage());

  copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));

  const urls = routes.filter((r) => r !== '/404.html');
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => ` <url><loc>${site.domain}${u}</loc><changefreq>${u === '/' || u === '/aktualis/' ? 'weekly' : 'monthly'}</changefreq><priority>${u === '/' ? '1.0' : u.split('/').length > 4 ? '0.5' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap, 'utf8');
  fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + site.domain + '/sitemap.xml\n', 'utf8');

  /* Apache-tárhelyhez (pl. Rackhost): a régi címek átirányítása, 404, gyorsítótár.
     Cloudflare Pages ezt nem olvassa — ott a pack-cloudflare.mjs _redirects/_headers
     fájlja működik, és a .htaccess-t kiveszi a csomagból. */
  fs.writeFileSync(path.join(DIST, '.htaccess'), String.raw`# generálva: tools/build-site.mjs
ErrorDocument 404 /404.html
Options -Indexes

<IfModule mod_rewrite.c>
RewriteEngine On
RewriteRule ^index\.html$ / [R=301,L]
RewriteRule ^termek\.html$ /termekek/ [R=301,L]
RewriteRule ^kapcsolat\.html$ /kapcsolat/ [R=301,L]
RewriteRule ^akciok\.html$ /akciok/ [R=301,L]
RewriteRule ^markak_partnerek\.html$ /markak/ [R=301,L]
RewriteRule ^palyazat\.html$ /palyazatok/ [R=301,L]
RewriteRule ^galeria2/ /galeria/ [R=301,L]
</IfModule>

<IfModule mod_headers.c>
Header set X-Content-Type-Options "nosniff"
Header set Referrer-Policy "strict-origin-when-cross-origin"
<FilesMatch "\.(webp|png|jpg|svg|pdf|css|js)$">
Header set Cache-Control "public, max-age=604800"
</FilesMatch>
<FilesMatch "\.woff2$">
Header set Cache-Control "public, max-age=31536000, immutable"
</FilesMatch>
</IfModule>
`, 'utf8');

  console.log(`${urls.length} oldal -> dist/`);
  console.log(`  ${kategoriak.length} kategória, ${products.length} termék, ${galeria.length} + 3 galériakép, ${bejegyzesek.length} hír`);
}

build();
