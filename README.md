# purienu42.elyga.lt

Daugiabučio namo Purienų g. 42 savininkų bendrijos (Šiauliai) statinis tinklapis [purienu42.elyga.lt](https://purienu42.elyga.lt), talpinamas GitHub Pages. Senasis adresas `purienu42.sutura.lt` nukreipiamas į šį (atskira repozitorija `Eligijus1/purienu42.sutura.lt`).

2026-12-25 perkeltas iš Google Sites. Puslapių adresai palikti tokie patys kaip sename tinklapyje. 2026-12-29 pakeistas dizainas: naujas pradinis puslapis su namo nuotraukomis ir trimačiu maketu, šviesus ir tamsus vaizdas.

- `index.html`: pradinis puslapis (rekvizitai ir kontaktai, 3D maketas, nuotraukos, istorijos santrauka).
- `nuorodos/`, `dokumentai-1/` (Dokumentai), `istorija/`, `problemu-registravimas/`: pagrindiniai puslapiai.
- `home/`: senas naujienų puslapis (2012–2019 m. įrašų sąrašas), `home/<pavadinimas>/` atskiri įrašai.
- `dokumentai/`: nukreipimas į pradinį puslapį (sename tinklapyje šis adresas rodė kontaktus).
- `404.html`: klaidos puslapis.
- `css/style.css`: stiliai. Spalvos paimtos iš paties namo: kreminės fasado plokštės, pilkšvai rudos juostos, grafito langų angokraščiai, purienos geltona.
- `js/site.js`: meniu siaurame ekrane, šviesaus ir tamsaus vaizdo perjungimas, nuotraukų peržiūra per visą ekraną, 3D maketo užkrovimas. Be JavaScript tinklapis veikia (meniu rodomas visas, nuotraukos atsidaro kaip nuorodos).
- `js/namas3d.js`: trimatis namo maketas (fasadai nupiešti programiškai, matmenys apytiksliai). Užkraunamas tik pradiniame puslapyje, kai maketas priartėja prie ekrano. Jei WebGL neveikia, lieka nuotrauka iš viršaus.
- `js/vendor/three.module.min.js`: biblioteka [three.js](https://threejs.org) 0.160.0 (MIT licencija), laikoma čia pat, todėl iš trečiųjų šalių niekas nekraunama.
- `img/`: įrašų nuotraukos, namo nuotraukos po renovacijos (`namas-*.webp`), piktogramos (`icon-96.png`, `icon-192.png`, `apple-touch-icon.png`) ir dalijimosi paveikslėlis `og.jpg` (1200 × 630).
- `robots.txt`, `sitemap.xml`: paieškos sistemoms.
- `.nojekyll`: išjungia Jekyll, failai atiduodami tokie, kokie yra.

Dokumentai, formos ir žemėlapis įterpti iš „Google“ (Drive, Forms, Maps): jie rodomi tiesiai iš ten ir šioje repozitorijoje nelaikomi.

Diegimas: kiekvienas `push` į šaką `main` automatiškai atnaujina tinklapį (GitHub Pages, „Deploy from a branch“, `main`, šakninis katalogas). Kompiliavimo žingsnio nėra.

Meniu, poraštė ir `<head>` dalis (CSS ir JS nuorodos su versijos numeriu) visuose puslapiuose yra vienodi. Juos įrašo skriptas, kuris laikomas ne šioje repozitorijoje. Keičiant ranka reikia pakeisti visus HTML failus, o pakeitus CSS ar JS padidinti versijos numerį nuorodose (`css/style.css?v=2`, `js/site.js?v=2`, `namas3d.js?v=2` faile `js/site.js`). Pridėjus puslapį, jį reikia įrašyti į `sitemap.xml`.

Peržiūra kompiuteryje: `python -m http.server --directory .`
