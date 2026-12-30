# Paletta Vakolatcentrum – weboldal

Statikus oldal: `data/` → `node tools/build-site.mjs` → `dist/`.
Minden push a `main` ágra újraépíti és élesíti (GitHub Actions → Pages).

A `data/cms/` fájlait az admin felület is írja – kézi szerkesztés előtt `git pull`.
