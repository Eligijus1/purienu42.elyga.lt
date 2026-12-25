# purienu42.elyga.lt

Daugiabučio namo Purienų g. 42 savininkų bendrijos (Šiauliai) statinis tinklapis [purienu42.elyga.lt](https://purienu42.elyga.lt), talpinamas GitHub Pages. Senasis adresas `purienu42.sutura.lt` nukreipiamas į šį (atskira repozitorija `Eligijus1/purienu42.sutura.lt`).

2026-12-25 perkeltas iš Google Sites. Puslapių adresai palikti tokie patys kaip sename tinklapyje.

- `index.html`: rekvizitai ir kontaktai.
- `nuorodos/`, `dokumentai-1/` (Dokumentai), `istorija/`, `problemu-registravimas/`: pagrindiniai puslapiai.
- `home/`: senas naujienų puslapis (2012–2019 m. įrašų sąrašas), `home/<pavadinimas>/` atskiri įrašai.
- `dokumentai/`: nukreipimas į pradinį puslapį (sename tinklapyje šis adresas rodė kontaktus).
- `404.html`: klaidos puslapis.
- `css/style.css`: stiliai.
- `img/`: įrašų nuotraukos, piktogramos (`icon-96.png`, `icon-192.png`, `apple-touch-icon.png`) ir dalijimosi paveikslėlis `og.png` (1200 × 630).
- `robots.txt`, `sitemap.xml`: paieškos sistemoms.
- `.nojekyll`: išjungia Jekyll, failai atiduodami tokie, kokie yra.

Dokumentai, formos ir žemėlapis įterpti iš „Google“ (Drive, Forms, Maps): jie rodomi tiesiai iš ten ir šioje repozitorijoje nelaikomi.

Diegimas: kiekvienas `push` į šaką `main` automatiškai atnaujina tinklapį (GitHub Pages, „Deploy from a branch“, `main`, šakninis katalogas). Kompiliavimo žingsnio nėra.

Keičiant meniu ar poraštę reikia pakeisti visus HTML failus. Keičiant CSS reikia padidinti versijos numerį nuorodoje (`css/style.css?v=1`). Pridėjus puslapį, jį reikia įrašyti į `sitemap.xml`.

Peržiūra kompiuteryje: `python -m http.server --directory .`
