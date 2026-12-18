# RideShare — Java 15

## Çfarë ndërtova

Këtë javë demonstrova si mund ta kuptojë një studente që udhëton për në AAB nëse shoferi ia ka siguruar vendin. Përdora dy llogari të ndryshme GitHub, njërën si shofer dhe tjetrën si udhëtare.

## Provat që bëra

### Prova 1: Demoja ka një fillim, veprim dhe rezultat të qartë.

Më 18 dhjetor e bëra demonstrimin me një koleg. Fillimisht kërkova një vend si udhëtare. Prisja që pas pranimit të zvogëlohej numri i vendeve të lira, të merrja njoftim dhe gjendja të ruhej pas rifreskimit.

Nga llogaria e shoferit e pranova kërkesën. Numri i vendeve të lira u zvogëlua dhe si udhëtare mora njoftimin. Pas rifreskimit gjendja mbeti e njëjtë. Për kolegun ishte e qartë si kaloi kërkesa nga udhëtarja te shoferi dhe si u kthye konfirmimi.

Gjatë kontrollit të mëvonshëm në Neon nuk u gjet asnjë kërkesë ose njoftim i ruajtur nga 18 dhjetori. Për këtë demonstrim mund të konfirmoj vetëm atë që pashë në aplikacion.

**Prova automatike për vendin e fundit**

Për këtë rast përdora një test me serverin lokal dhe sesione të simuluara. Skripti krijoi në Neon dy udhëtime fiktive me nga një vend të lirë.

| Hapi | Çfarë prisja | Çfarë ndodhi |
| --- | --- | --- |
| Kërkesa për vend | Shoferi ta shihte kërkesën dhe të mbetej një vend i lirë. | Kërkesa u shfaq vetëm te shoferi i udhëtimit. Mbeti një vend. Përsëritja e kërkesës ktheu 409. |
| Dy pranime njëkohësisht për vendin e fundit | Vetëm njëra kërkesë të pranohej. | K-88 u pranua (200). Për K-90 serveri ktheu 409 dhe kërkesa mbeti në pritje. Neon dhe API-ja treguan 0 vende të lira. |
| Njoftimi i udhëtares | Vetëm udhëtarja e pranuar të merrte konfirmim. | Për K-88 u krijua N-32. Për K-90 nuk pati njoftim pranimi. Në udhëtimin tjetër, pasi u hap N-33 për K-92, numri i njoftimeve të palexuara ra nga 1 në 0. |

Pas provës skripti hoqi të dhënat që krijoi. Kaluan edhe pesë testet e Javës 14.

### Prova 2: Mund të shpjegoj kontributin tim pa lexuar kodin e AI-së.

Për mbrojtjen individuale zgjodha dy pyetje që lidhen me pranimin e një kërkese. Doja të kuptoja kush ka të drejtë ta pranojë dhe si shmanget rezervimi i dyfishtë.

Në Javën 14 punova te kontrolli i pronësisë së udhëtimit. Serveri e njeh shoferin nga llogaria me të cilën ka hyrë dhe kontrollon nëse udhëtimi është i tij. Kur një shofer tjetër provoi ta pranonte kërkesën në test, serveri ia mohoi veprimin (403). Kërkesa mbeti në pritje dhe vendi mbeti i lirë.

Nga prova me vendin e fundit kuptova pse numri i vendeve kontrollohet në databazë. Gjatë pranimit, databaza bllokon përkohësisht rreshtin e udhëtimit. Kështu, tentativa e dytë pret derisa të përfundojë e para. Kur kontrollon sa vende kanë mbetur, gjen zero.

### Prova 3: Raporti përmban linkun e demos dhe kufizimet e njohura.

Prisja që [demoja](https://rideshare-mobile-two.vercel.app/) të hapej dhe vendet në listë të përputheshin me Neon. Faqja kryesore, paneli dhe [udhëtimi 1](https://rideshare-mobile-two.vercel.app/udhetimi/1/sinkronizim) u hapën me status 200. Për Prishtinë → AAB, ora 08:00, API-ja publike dhe Neon treguan një vend të lirë. Pa hyrë në llogari, kërkesat për gjendjen dhe njoftimet kthyen 401. Për demonstrimin e të dy roleve duhen dy sesione të veçanta.

## Ku gjendet puna

- [RideShare në Vercel](https://rideshare-mobile-two.vercel.app/) dhe [paneli](https://rideshare-mobile-two.vercel.app/panel)
- [Gjendja e udhëtimit](src/components/GjendjaUdhetimit.tsx) dhe [njoftimet](src/components/Njoftimet.tsx)
- [API-ja e kërkesave](src/app/api/udhetimet/%5Bid%5D/gjendja/route.ts), [API-ja e njoftimeve](src/app/api/njoftimet/route.ts) dhe [pranimi në databazë](schema-java12.sql)
- [Prova me Neon](tests/java-12-neon.cjs) dhe [testet e Javës 14](tests/java-14.test.cjs)

## Çfarë mbetet për përmirësim

Shoferi ende nuk mund të krijojë një udhëtim nga telefoni. Do të shtoja një formular ku mund të caktojë nisjen, destinacionin, orën, vendtakimin dhe numrin e vendeve.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

Codex më ndihmoi të përgatis demonstrimin dhe raportin. Ai ekzekutoi testet dhe krahasoi të dhënat e API-së me Neon. Vetë e provova rrjedhën me dy llogari dhe kontrollova edhe gjendjen pas rifreskimit.
