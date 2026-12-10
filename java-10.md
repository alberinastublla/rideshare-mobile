# Java 10 – Dy ekrane, nje gjendje dhe kontrolli i lejeve

## Projekti
RideShare Mobile

Repository: https://github.com/alberinastublla/rideshare-mobile

## Qellimi
Testimi i roleve dhe kontrollit te pronesise se udhetimeve.

## Funksionalitetet
- Hyrja me GitHub.
- Ndarja e roleve udhetar dhe shofer.
- Ndryshimi i ores vetem nga shoferi i autorizuar.
- Kontrolli i pronesise ne server dhe databaze.
- Shfaqja e mesazheve te suksesit dhe refuzimit.

## Prova 1 – Udhetari
Pritshmeria: Udhetari nuk mund te ndryshoje oren.
Rezultati: Kaloi. Formulari nuk u shfaq per udhetarin.

## Prova 2 – Perdoruesi pa hyrje
Pritshmeria: Perdoruesi pa hyrje nuk ka formular per ndryshimin e ores.
Rezultati: Kaloi.

## Prova 3 – Shoferi i autorizuar
Pritshmeria: Shoferi ndryshon oren e udhetimit te vet.
Vezhgimi: U shfaq mesazhi "Ora u ruajt me sukses".
Ne databaze udhetimi 2 kishte oren 08:25.
Rezultati: Kaloi.

## Prova 4 – Ndryshimi i ID-se ne formular
Hapat: Ndryshova vleren e fshehur te ID-se nga 2 ne 1 permes Chrome DevTools dhe dergova formularin.
Pritshmeria: Serveri duhet ta refuzoje ndryshimin e udhetimit te nje shoferi tjeter.
Vezhgimi: U shfaq mesazhi "Nuk ke leje per kete udhetim. Ora nuk ndryshoi."
Ne Neon, udhetimi 1 mbeti 08:00 dhe udhetimi 2 mbeti 08:25.
Rezultati: Kaloi.

## Siguria
Kontrolli i rolit dhe pronesise realizohet ne server.
ID-ja e shoferit merret nga sesioni dhe nuk besohet nga formulari.

## Ndihma nga AI
Perdora ChatGPT per udhezime teknike, kontrollin e kodit dhe dokumentimin e testeve.
Rezultatet u verifikuan ne aplikacion dhe ne databazen Neon.

## Ritestimi i sinkronizimit më 10 dhjetor 2026

Faqja `/udhetimi/[id]/sinkronizim` rilexon gjendjen çdo 5 sekonda
përmes `/api/udhetimet/[id]/gjendja`. API-ja përdor sesionin për të
zgjedhur cilat kërkesa duken në secilën pamje. Pas rilidhjes niset një
lexim i menjëhershëm. Skedarët kryesorë janë
`src/components/GjendjaUdhetimit.tsx`, `src/lib/kerkesat.ts` dhe
`schema-java09-java10.sql`.

1. Për udhëtimin e parë fiktiv të provës, me një vend në fillim, dy
   udhëtarë dërguan nga një kërkesë. API-ja ktheu 200 për kërkesat fillestare
   dhe 409 për përsëritjet. Në Chrome, shoferi pa emrin e udhëtarit
   fiktiv, ndërsa udhëtari pa statusin në pritje.
2. Dy pranime për të njëjtin vend u nisën paralelisht si shoferi pronar.
   Vetëm njëri dha 200. Pamja e shoferit kaloi nga një vend në zero pa
   rifreskim manual. Në Neon u ruajt një kërkesë e pranuar dhe një në pritje.
3. Udhëtari u vendos offline para pranimit. Ndërfaqja mbajti numrin e
   fundit dhe bllokoi veprimet e rrjetit. Pas rilidhjes, vlera kaloi në
   zero dhe u shfaq statusi i tij i ruajtur.

Provat përdorën kontekste Chrome me sesione fiktive të ndara. Prova me
rast të zgjedhur nga kolegu mbetet për demonstrim. [Rezultati i provës](evidence/java-13/neon-retest.json)
