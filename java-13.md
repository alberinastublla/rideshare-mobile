# RideShare · Java 13

## Pika e nisjes

- Auditova listën publike në `http://127.0.0.1:3413/`. Të dy versionet lexuan të njëjtat shtatë udhëtime nga Neon. SHA-256 i përgjigjes së API-së ishte `wqEiaPI3v/kJcugC+ofzp09fBHnAQ5SuC9wTfzMbol8=` në të dyja nisjet.
- Përdora Chrome Headless 158, Lighthouse 12.8.2, Navigation · Mobile · Performance, emulim 412 × 823 me DPR 1,75. Çdo matje nisi në profil të ri me rivendosje të storage. Rrjeti i simuluar kishte RTT 150 ms, throughput 1638,4 kbit/s dhe ngadalësim CPU 4×.
- Të dy variantet u nisën me `npm run build` dhe `npm run start -- -H 127.0.0.1 -p 3413`. Pika e përbashkët në Git ishte `2b7b94e` me korrigjimet lokale. Për versionet e matura shënoj ID-të e build-it dhe hash-et e `page.tsx` sepse build-et u prodhuan para commit-it.
- Lighthouse identifikoi titullin “RideShare · Udhëtimet për AAB” si LCP. Në bazë, TTFB ishte 631–1013 ms dhe titulli priste leximin e listës nga Neon. Parashikimi im ishte që titulli dhe navigimi të shfaqeshin më herët nëse lista ngarkohej veçmas.

## Matjet

| Versioni | Build ID | Metrika | Matja 1 | Matja 2 | Matja 3 | Mediana |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Para | `Rpy8VcwHoJOshiM5x0SBT` | LCP, ms | 1749,46 | 1661,21 | 1590,10 | 1661,21 |
| Pas | `9zg2_uIt-8woj89E7huLZ` | LCP, ms | 1298,83 | 1193,04 | 1235,93 | 1235,93 |

Hash-et Git të `src/app/page.tsx` ishin `f7bb845ec326be3c3b11236521ebbb5570efb593` para dhe `b4fe9c73e0f03350197d9bce921a38625fccd241` pas. CLS ishte 0 në të gjashtë matjet. Mediana e LCP-së ra me 425,29 ms, ose 25,60%.

## Ndryshimi

Në `src/app/page.tsx`, faqja renderon titullin dhe navigimin menjëherë, ndërsa një kufi React `Suspense` ngarkon listën. Mesazhi i pritjes zëvendësohet nga lista, gjendja bosh ose mesazhi për gabim. Ndryshimet e të preferuarave u bënë te detajet e udhëtimit dhe në API-në përkatëse.

- TTFB pas ndryshimit zbriti në 51–81 ms në dy auditime. Në auditimin e parë ishte 1027 ms. Disa raporte dhanë paralajmërim për CPU të ngadaltë. Përfshiva të gjashtë matjet e planifikuara, me nga zero kërkesa rrjeti të papërfunduara.
- Pikët e përgjithshme të performancës ishin 89, 80, 84 para dhe 87, 75, 87 pas. TBT luhatej dhe arriti 1452 ms në matjen e dytë pas ndryshimit. Përmirësimi i matur ishte te LCP.
- Provat para ndryshimit gjenden te [matja 1](evidence/java-13/before-1.json), [matja 2](evidence/java-13/before-2.json) dhe [matja 3](evidence/java-13/before-3.json).
- Provat pas ndryshimit gjenden te [matja 1](evidence/java-13/after-1.json), [matja 2](evidence/java-13/after-2.json) dhe [matja 3](evidence/java-13/after-3.json).

### Korrigjimi i auditimit para matjes

Pesë raportet fillestare `para-*.json` dhe `pas-*.json` kishin paralajmërimin e timeout-it dhe `/api/udhetimet` me status 200 e `finished: false`. Alias-i `@/` i projektit në rrënjë importonte PWA-në e vjetër nga `aplikacioni/src`. Ajo e kërkonte listën pas `ready` dhe `controllerchange` dhe priste vetëm header-at e përgjigjes. Lista ishte tashmë e disponueshme nga renderimi në server. Raportet konfirmojnë kërkesën e papërfunduar. Mekanizmi i brendshëm i Chrome që e la në atë gjendje mbetet i pakonfirmuar.

Alias-i tani përdor `src/`. Lista publike e renderuar i kalon Service Worker-it përmes `postMessage` dhe ruhet në Cache API. `offline.html` vazhdon të rifreskojë listën përmes API-së, ku afati 8 s kufizon pritjen e rrjetit dhe pastaj përdoret kopja e fundit. Përgjigjet e sintetizuara përdorin header-a që përputhen me trupin JSON. Në të gjashtë auditimet përfundimtare mungoi kërkesa automatike `/api/udhetimet` gjatë ngarkimit të faqes. Raportet ndërmjetëse `baseline-*.json` dhe `optimized-*.json` u ruajtën si prova diagnostike. Ato ende përdornin alias-in e vjetër.

## Rasti 1 · Lista mbërrin më shpejt

Kontrollova listën në Chrome në gjerësi 1280 dhe 412 px. Filtri fshehu kartat për një term pa rezultat. Me nisjen e udhëtimit të parë, karta u shfaq dhe lidhja hapi detajet për ID-në e përzgjedhur. Një ID që mungonte ktheu 404 me lidhje për kthim te lista. [Prova në Chrome](evidence/java-13/browser-retest.json)

## Rasti 2 · Pamja mbetet e qëndrueshme

Në profilin Mobile lista u shfaq pa tejkalim horizontal dhe CLS mbeti 0. Lidhja e detajeve u provua pas ngarkimit të listës. Në provën offline, pas ndaljes së serverit, hapja e faqes shfaqi listën e ruajtur. Pas rinisjes, rifreskimi mori listën nga serveri. Chrome raportoi zero gabime instalueshmërie dhe zero gabime të papritura në Console gjatë provës.

## Rasti 3 · Optimizimi ruan saktësinë

Në dy prova me nga një vend, kërkesa e parë u krijua me HTTP 200 dhe dublikati mori 409. Dy pranimet u panë duke pritur njëkohësisht në Neon në secilën provë. Një pranim dha 200, tjetri 409, dhe vendet ranë nga 1 në 0. Në të dyja provat, ripranimi i kërkesës fitoi refuzim 409 dhe vetëm udhëtari përkatës pa njoftimin. Leximi i njoftimit e uli numrin e të palexuarave nga 1 në 0. Paneli shfaqi kërkesën te shoferi pronar. Udhëtari që tentoi të pranonte mori 403, shoferi jopronar mori 409 dhe ID-ja e pavlefshme mori 400. Kërkesa e re me zero vende mori 409.

Në dy pamje Chrome, shoferi pa zero vende pa rifreskim manual. Udhëtari offline mbajti vlerën e fundit 1 dhe mori vlerën 0 sapo u rilidh. U pastruan dy udhëtimet dhe pesë profilet e provës. ID-të dhe rezultatet e hollësishme gjenden në [provën e integrimit](evidence/java-13/neon-retest.json).

Chrome simuloi përgjigje me gabim për të preferuarat. Ndërfaqja riktheu gjendjen e mëparshme si pas dështimit të shtimit, ashtu edhe pas dështimit të heqjes. Tetë kontrollet lokale për vendndodhjen përdorën koordinata dhe saktësi të simuluara. [Prova në Chrome](evidence/java-13/browser-retest.json)

Hyrja OAuth me një llogari reale, instalimi fizik në telefon dhe demonstrimi me koleg mbeten prova manuale. Sesionet e testuara u krijuan posaçërisht për procesin lokal.

## Dorëzimi

Raporti dhe kodi kontrollohen në repository-n personal. Lidhjen e Issue-t e shton studentja pasi të hapë dorëzimin për Javën 13. Burimi i ushtrimit dhe i modelit është faqja e profesorit. [Ushtrimet](https://arbenl.github.io/lendet/2026-2027/mobile/java-13/ushtrimet.html) · [Modeli](https://arbenl.github.io/lendet/2026-2027/mobile/java-13/java-13-model.md)
