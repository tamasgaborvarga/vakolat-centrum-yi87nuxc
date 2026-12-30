/* A dist/ másolata GitHub Pages-alútvonalra (/<repo>/): a gyökér-abszolút hivatkozások
   (href, src, srcset, data-full) elé kerül az alútvonal, minden oldal noindex.
   A forrás dist/ érintetlen — csak a github/ másolatot írja.
   node tools/github-base.mjs <mappa> <repo>
*/
import fs from 'node:fs';
import path from 'node:path';

const [dir, repo] = process.argv.slice(2);
const base = "/" + (repo || "");  // perjel nélkül jön, lehet több szint is: repo/bemutato (Git Bash az /x-et útvonallá írná)
if (!dir || !/^(\/[\w-]+)+$/.test(base)) throw new Error('használat: github-base.mjs <mappa> <repo>[/<almappa>]');

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.name === '.git' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

let n = 0;
for (const f of walk(dir).filter((f) => f.endsWith('.html'))) {
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/\b(href|src|data-full)="\/(?!\/)/g, `$1="${base}/`);
  s = s.replace(/\b((?:image)?srcset)="([^"]*)"/g, (_, a, v) => `${a}="${v.replace(/(^|,\s*)\/(?!\/)/g, `$1${base}/`)}"`);
  s = s.replace(/<meta name="robots"[^>]*>/g, '');
  s = s.replace(/<head>/, '<head>\n<meta name="robots" content="noindex, nofollow">');
  fs.writeFileSync(f, s);
  n++;
}
fs.writeFileSync(path.join(dir, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
fs.rmSync(path.join(dir, '.htaccess'), { force: true });
fs.rmSync(path.join(dir, 'sitemap.xml'), { force: true });
console.log(`${n} oldal átírva ${base}/ alá, noindex`);
