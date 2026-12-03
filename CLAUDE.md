# bikeskills.cz – MTB škola BIKESKILLS

Statický web s vlastním CMS. Podrobnosti v `README.md`.

## Stack
- Frontend: HTML/CSS/JS z exportu Webflow (vyčištěno od Udesly), zdroj exportu v `bikeskills.webflow/`
- CMS: Firebase Firestore + vlastní admin v `public/admin/`
- Hosting: Firebase Hosting, projekt `bikeskills-web`; Storage pro obrázky, Auth e-mail/heslo
- Cloud Functions v `functions/`
- CI/CD: `.github/workflows/deploy.yml` – push do `main` = produkce

## Příkazy
- `npm run serve` – Firebase emulátory
- `npm run deploy:hosting` – warm-cache → sitemap → prerender → deploy hostingu
- `npm run deploy:rules` – Firestore/Storage pravidla
- `npm run import` – import z WordPress XML (`scripts/wp-import.js`)

## Větve
`main` produkce · `develop` staging · `webflow-export` surové exporty

## Poznámky
- SEO audit: `SEO-AUDIT-2026-04.md`, `seo-audit-2026-04/`; pravidelná kontrola: `SCHEDULED-28DAY-CHECK.md`
- Indexování sleduje Google Search Console (`sc-domain:bikeskills.cz`).
- Obchod shop.bikeskills.cz je samostatný projekt (PrestaShop) ve složce `shop.bikeskills.cz`.
