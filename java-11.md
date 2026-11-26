# Java 11 - Pergjigjja behet njoftim

## Projekti
RideShare Mobile

Repository: https://github.com/alberinastublla/rideshare-mobile

## Qellimi
Krijimi i njoftimeve personale pas pranimit te kerkeses nga shoferi, ruajtja e tyre ne Neon dhe perditesimi automatik cdo 5 sekonda.

## Rasti 1 - Pergjigjja behet njoftim

Udhetimi: 12
Kerkesa: K-8
Njoftimi: N-1

Pritshmeria: Pas pranimit, udhetari merr nje njoftim te palexuar.

Rezultati: Kaloi. Udhetari mori njoftimin N-1 dhe numri i palexuar u be 1.

## Rasti 2 - Hapja dhe shenimi si i lexuar

Pritshmeria: Hapja e njoftimit N-1 paraqet kerkesen K-8 dhe numri i palexuar behet 0.

Rezultati: Kaloi. Kerkesa e sakte u hap dhe read_at u ruajt ne Neon. Pas Refresh njoftimi mbeti ne histori si i lexuar.

## Rasti 3 - Rilidhja pa njoftime te dyfishta

Udhetimi: 13
Kerkesa: K-9
Njoftimi: N-2

Pritshmeria: Udhetari offline nuk merr njoftimin deri ne rilidhje. Pas rilidhjes merr vetem nje njoftim te ri.

Rezultati: Kaloi. Pas rikthimit te rrjetit u shfaq N-2. Numri i palexuar mbeti 1 edhe pas leximeve periodike. Pranimi i perseritur ne Neon ktheu false dhe nuk krijoi njoftim tjeter.

## Skedaret e ndryshuar

- src/app/api/njoftimet/route.ts
- src/components/Njoftimet.tsx
- src/components/GjendjaUdhetimit.tsx
- schema-java11.sql

Faqja e testimit: /udhetimi/12/sinkronizim

## Siguria

Marresi i njoftimit percaktohet nga kerkesa ne databaze. Serveri kontrollon identitetin nga sesioni. Kufizimi UNIQUE parandalon njoftimet e dyfishta. Pranimi dhe krijimi i njoftimit ruhen ne te njejtin transaksion.

## Kufizimet

Web Push nuk eshte implementuar, sepse eshte opsional. Toast-i eshte implementuar, por nuk eshte dokumentuar vecmas me fotografi.

## Ndihma nga AI

Perdora ChatGPT per udhezime dhe implementim. Testet i realizova ne dy sesione te ndryshme te RideShare dhe kontrollova rezultatet ne Neon.
