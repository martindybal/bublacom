# Bublacom

[Veřejný náhled na GitHub Pages](https://www.dybal.it/bublacom/) · [Původní web](https://www.bublacom.cz/) · [Otevřené úkoly](https://github.com/martindybal/bublacom/issues)

Web se sestavuje v Astro jako statické HTML, CSS a JavaScript. Ke spuštění ani k sestavení nepotřebuje původní CMS, databázi ani klíče služeb. GitHub Pages používají doménu vlastníka účtu a cestu `/bublacom/`. Ostrá doména firmy zůstává beze změny.

## Kde upravit obsah

| Co chci změnit | Soubor |
|---|---|
| Úvodní stránku | [src/pages/index.astro](src/pages/index.astro) |
| Text stránky, FAQ nebo cenu realizace | Odpovídající soubor v [src/pages](src/pages), například [kamerové systémy pro firmy](src/pages/kamerove-systemy-firmy.astro) |
| Hlavní i mobilní menu | [src/data/navigation.json](src/data/navigation.json) |
| Vybraná hodnocení na stránce Reference | [src/data/reviews.json](src/data/reviews.json) v pořadí zobrazení |
| Firemní reference | [src/pages/reference.astro](src/pages/reference.astro) |
| Pás s doporučeními na dalších stránkách | [src/components/Testimonials.astro](src/components/Testimonials.astro) |
| Kontaktní údaje | [Kontakt](src/pages/kontakt.astro), [panel](src/components/QuickContact.astro), [výzva](src/components/ContactSection.astro), [patička](src/components/Footer.astro) a [strukturovaná data](src/data/schema) |
| Fotky a ikony | [public/img](public/img), komponenta [Photo](src/components/Photo.astro) obsluhuje běžné displeje i vyšší rozlišení |
| Styly a interakce | Původní styly jsou v [public/css](public/css), úpravy a ovládání v [src/scripts](src/scripts) |

Adresy odpovídají názvům souborů včetně velkých písmen. Interní odkazy pište například jako `href={url('/kontakt/')}` s funkcí z [src/lib/url.ts](src/lib/url.ts). Ta přidá cestu projektu. Při úpravě nabídky zachovejte její atribut `offer`. Při úpravě častých otázek zkontrolujte i případný soubor se stejným názvem v `src/data/schema`.

Na stránce referencí se nejprve zobrazí devět hodnocení. Tlačítko vloží další z již staženého HTML bez nového požadavku. Funguje i [přímý odkaz na všechna hodnocení](https://www.dybal.it/bublacom/reference/?loadRest=1#hodnoceni-zakazniku). Astro přednačítá stránky při najetí na odkazy.

## Lokální spuštění a kontrola

Použijte Node.js 24 podle [souboru .nvmrc](.nvmrc) a npm.

```sh
npm ci
npm run dev
```

Otevřete [localhost:4321/bublacom/](http://localhost:4321/bublacom/). Před zveřejněním můžete ověřit sestavený web těmito příkazy.

```sh
npm run check
npm run build
npm test
npx playwright install chromium --only-shell
npm run test:browser
```

Kontroly procházejí odkazy včetně kotev, lokální soubory a formuláře. Chromium na počítači i mobilu zkouší načtení dalších recenzí bez posunu, přímý odkaz, navigaci, nabídku, FAQ, galerii a kontaktní okno. [GitHub Actions](.github/workflows/pages.yml) kontroly zopakují a úspěšné sestavení větve `main` automaticky zveřejní. Výstup ve složce `dist` se v Gitu neukládá.

## Rozsah převodu

K 22. 12. 2026 bylo v [mapě původního webu](https://www.bublacom.cz/sitemaps/sitemap.default.xml) 67 adres. Funkčních bylo 66, všechny jsou v projektu. Odkazy na stránkách byly zkontrolovány i mimo mapu. Adresa [Břeclavi](https://www.bublacom.cz/zabezpecovaci-systemy-breclav) vracela 404. Vlastní chybová stránka je v [404.astro](src/pages/404.astro).

[Protokol vizuálního porovnání](docs/porovnani.md) shrnuje měření při převodu. V obsahu zůstaly dvě původní odlišnosti, které stojí za ověření u firmy. V patičce vede text `fakturace@bublacom.cz` na `info@bublacom.cz`. Stránka GDPR používá adresu `jarda@bublacom.com`, ostatní kontakty používají doménu `.cz`.

Formuláře se dají vyplnit a ověřují vstupy. Při pokusu o odeslání zobrazí upozornění s přímým kontaktem. Údaje ani soubory nikam neodesílají. O zpracování se rozhodne zvlášť.

- [#1 Kontaktní formulář](https://github.com/martindybal/bublacom/issues/1)
- [#2 Poptávka typové realizace](https://github.com/martindybal/bublacom/issues/2)
- [#3 Nové hodnocení zákazníka](https://github.com/martindybal/bublacom/issues/3)
- [#4 Externí chat Smartsupp](https://github.com/martindybal/bublacom/issues/4)

## Rychlost a přechody

Astro ClientRouter při interním přechodu ponechá na obrazovce původní stránku, zatímco se připravuje nová. Na hlavní obrázky čeká nejvýše 350 ms po načtení HTML. Skripty v `src/scripts/site.js` po výměně obsahu znovu zapnou galerie, menu a formuláře. Při přidání nového ovládacího prvku ošetřete i úklid při odchodu ze stránky.

Na počítači se po 100 ms nad přímým odkazem horního menu začnou připravovat také úvodní obrázky cíle. Seznam generuje sestavení z `navigation.json` a hotových stránek. Při zjištěném úsporném režimu nebo síti 2G se toto přednačtení vynechá.

Nový obsah při přechodu na jinou stránku plynule vystoupá o 10 px za 180 ms. Hlavička zůstane na místě. Přechod se vynechá u kotev, historie i při systémové předvolbě omezeného pohybu. Parametry jsou v [site.css](src/scripts/site.css).

Při volbě v mobilním menu se obsah nové stránky nepohybuje. Po přípravě cíle se během 210 ms zasune pouze nabídka pod hlavičku. V prohlížečích bez View Transitions se výměna provede přímo. Výšku stránky při otevření menu ponechte beze změny, aby se při zavření a při návratu historií zachovala pozice čtenáře.

V komponentě `Photo` použijte `priority` pro hlavní fotografii a `eager` pro další nezbytné obrázky v prvním pohledu. Vzdálené sekce s atributem `defer` začnou načítat fotografie 640 px před vstupem do obrazovky. Ostatní fotky používají nativní odložené načítání. Pro nové jazyky mimo latinku zkontrolujte znaky v písmech podle [návodu ve skriptu](scripts/subset-fonts.py).

Na náhledové doméně zajišťuje [úprava výsledného HTML](scripts/pages-html.mjs), že se při navigaci nepřepisují moduly a veřejné e-mailové odkazy. Platí jen pro tento projekt.

Náhled má `noindex` a kanonické odkazy míří na originál. Nespouští produkční měření Google Tag Manageru, chat ani Turnstile. Při budoucí změně domény upravte `site` a `base` v [astro.config.mjs](astro.config.mjs), prověřte integrace, adresy v metadatech a nastavení indexace v [Site.astro](src/layouts/Site.astro).

Design, texty a média původního webu jsou převzaty se svolením provozovatele pro Bublacom. Licence písem je v [public/fonts/OFL.txt](public/fonts/OFL.txt).
