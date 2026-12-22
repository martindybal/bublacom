# Vizuální porovnání webu Bublacom

Měření z 22. 12. 2026 zachycuje převod webu do Astro před přepnutím domény. Po prvním porovnání všech stránek se upravilo zaokrouhlování poloh karet zákazníků a rozměry okna galerie. Oba stavy referencí byly poté znovu porovnány a ovládání galerie prošlo samostatným testem.

Celkem jsem porovnal 66 veřejných stránek, chybovou stránku a rozbalená hodnocení ve dvou šířkách. Playwright spustil Chromium s rozlišením 1440 × 900 a 390 × 844 při DPR 1. Snímky vznikly po načtení obrázků a písem. Test zastavil animace i posuvné pásy, skryl dialog cookies, zablokoval služby třetích stran a v původní verzi po načtení písem přepočítal mřížku hodnocení bez přechodové animace. Pixelmatch porovnal snímky při prahu 0,1 se standardním vyloučením vyhlazování hran. Nula znamená shodu při tomto prahu.

| Rozsah | Snímků | Beze změny při prahu 0,1 | Odlišných pixelů | Všech pixelů | Podíl odchylky |
|---|---:|---:|---:|---:|---:|
| Celkem | 136 | 109 | 56 | 1 000 886 850 | 0,00000560 % |
| 1440 px | 68 | 48 | 43 | 755 569 440 | 0,00000569 % |
| 390 px | 68 | 61 | 13 | 245 317 410 | 0,00000530 % |
| Bez obou stavů referencí | 132 | 105 | 56 | 976 545 210 | 0,00000573 % |

Počet snímků s odlišnou výškou stránky je 0. Test zachytil 0 chyb načítání lokálních zdrojů, obrázků nebo běhu JavaScriptu a 0 odlišných rozměrů či poloh hlavních sekcí.

## Snímky s nenulovým rozdílem

| Stránka | Šířka | Odlišných pixelů | Všech pixelů | Podíl odchylky |
|---|---:|---:|---:|---:|
| `/elektricka-pozarni-signalizace-svj-druzstva` | 1440 | 1 | 13 903 200 | 0,00000719 % |
| `/elektroinstalace-pro-domy-a-domacnosti` | 1440 | 2 | 14 423 040 | 0,00001387 % |
| `/elektronicke-zabezpecovaci-systemy-firmy` | 1440 | 1 | 14 440 320 | 0,00000693 % |
| `/elektronicke-zabezpecovaci-systemy-svj-druzstva` | 1440 | 3 | 14 126 400 | 0,00002124 % |
| `/fotovoltaika-wallbox-svj-druzstva` | 1440 | 3 | 14 188 320 | 0,00002114 % |
| `/hromosvody-svj-druzstva` | 1440 | 5 | 13 917 600 | 0,00003593 % |
| `/kamerove-systemy-domacnosti` | 1440 | 2 | 14 005 440 | 0,00001428 % |
| `/lan-wi-fi-optika-firmy` | 1440 | 1 | 14 179 680 | 0,00000705 % |
| `/lan-wi-fi-optika-obce-mesta` | 1440 | 1 | 14 243 040 | 0,00000702 % |
| `/lan-wi-fi-optika-svj-druzstva` | 1440 | 5 | 14 122 080 | 0,00003541 % |
| `/sluzby/elektronicke-zabezpecovaci-systemy` | 1440 | 1 | 6 586 560 | 0,00001518 % |
| `/sluzby/rezervacni-systemy` | 1440 | 1 | 6 586 560 | 0,00001518 % |
| `/sluzby/smarthome` | 1440 | 1 | 6 552 000 | 0,00001526 % |
| `/sluzby/wifi-lan-optika` | 1440 | 1 | 6 552 000 | 0,00001526 % |
| `/smart-home-domy-a-domacnosti` | 1440 | 2 | 14 217 120 | 0,00001407 % |
| `/tv-satelitni-rozvody-firmy` | 1440 | 1 | 11 848 320 | 0,00000844 % |
| `/tv-satelitni-rozvody-svj-druzstva` | 1440 | 5 | 13 818 240 | 0,00003618 % |
| `/videotelefony-firmy` | 1440 | 1 | 14 214 240 | 0,00000704 % |
| `/videotelefony-svj-druzstva` | 1440 | 5 | 13 805 280 | 0,00003622 % |
| `/zabezpecovaci-systemy-uhersky-brod` | 1440 | 1 | 13 727 520 | 0,00000728 % |
| `/IT-sluby-obce-a-mesta` | 390 | 2 | 4 127 370 | 0,00004846 % |
| `/kamerove-systemy-obce-mesta` | 390 | 2 | 4 527 120 | 0,00004418 % |
| `/lan-wi-fi-optika-obce-mesta` | 390 | 2 | 4 534 530 | 0,00004411 % |
| `/obce-a-mesta` | 390 | 3 | 2 871 570 | 0,00010447 % |
| `/sluzby/elektronicke-zabezpecovaci-systemy` | 390 | 1 | 2 157 870 | 0,00004634 % |
| `/tv-satelitni-rozvody-svj-druzstva` | 390 | 2 | 4 248 660 | 0,00004707 % |
| `/videotelefony-firmy` | 390 | 1 | 4 414 800 | 0,00002265 % |

## Interakce

Na šířkách 320, 390, 575, 768, 1024 a 1440 px se po kliknutí objevilo 17 hodnocení místo původních devíti. Dokument zůstal načtený, poloha stránky se nezměnila ani o pixel a karty se nepřekrývaly. Přímý odkaz s parametrem `?loadRest=1#hodnoceni-zakazniku` zobrazil všech 17 karet a umístil začátek sekce do vzdálenosti 0,5 px od horního okraje.

V galerii na titulní stránce jsem ověřil při šířkách 320, 390 a 1440 px otevření přes celou obrazovku prohlížeče, další fotografii, návrat klávesnicí, otočení, přiblížení, výběr náhledu a zavření klávesou Escape. Po zavření zůstala zachována poloha stránky.
