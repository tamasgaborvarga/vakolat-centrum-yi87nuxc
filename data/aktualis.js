/* „Friss a telepről" — a bolt SAJÁT Facebook-oldaláról, 2026.
   facebook.com/profile.php?id=100075794713502  (mentve: 2026-09-24)

   Szabály: a `szoveg` a bejegyzés szó szerinti kivonata; nem bővítjük,
   nem fogalmazzuk át. A bejegyzések felsőfokú reklámállításai
   („a környék legnagyobb árukészletével és legjobb áraival") SZÁNDÉKOSAN
   kimaradnak: nem ellenőrizhetők, és a CLAUDE.md tiltja a piaci pozíciót.

   A képek a bejegyzések saját képei (data/_source-facebook/, a
   tools/prepare-facebook.py alakítja WebP-vé). Ahol a bejegyzéshez csak
   videó tartozott, ott nincs kép — nem teszünk mellé másikat.

   Lejárt, időhöz kötött közlések (pl. a 2026. augusztus 17–23-i zárva
   tartás) nem kerülnek ki: egy elavult zárva tartási hír többet árt,
   mint amennyit használ.

   `tipus`: rovatcímke a hírkártyán (Érkezés / Készletről / A telepről / Hír) —
   a bejegyzés jellegét írja le, nem tesz hozzá állítást. */

/* 2026-12-05 óta a hírek a data/cms/hirek.json-ban vannak: ezt a fájlt a
   megbízó az admin felületen (admin-worker/) szerkeszti, a Worker commitolja.
   Kézzel is szerkeszthető, de feltöltés előtt a github-feltolt.sh lehúzza a
   repó friss változatát. Mezők: id, datum, cim, szoveg, kiegeszites, kep,
   kategoria, link, leiro, tipus (a fenti szabályok érvényesek). */
import fs from 'node:fs';
export const bejegyzesek = JSON.parse(fs.readFileSync(new URL('./cms/hirek.json', import.meta.url), 'utf8'))
  .sort((x, y) => y.datum.localeCompare(x.datum));

/* Térkő-színek: 2026-06-22, három bejegyzés, mindegyik felirata egy színnév.
   A gyártót a bejegyzések nem nevezik meg — mi sem. */
export const terkoSzinek = [
  { nev: 'Sarkifény', f: 'terko-sarkifeny', w: 800 },
  { nev: 'Grafit', f: 'terko-grafit', w: 800 },
  { nev: 'Caffe-latte', f: 'terko-caffe-latte', w: 720 },
];

export const forras = {
  oldal: 'https://www.facebook.com/profile.php?id=100075794713502',
  mentve: '2026-11-26',
};
