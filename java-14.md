# RideShare — Java 14

## Çfarë ndërtova

Java 13 trajtoi performancën e listës. Këtë javë shtova prova të përsëritshme për pranimin e një kërkese. Te `src/app/api/udhetimet/[id]/gjendja/route.ts` serveri kontrollon pronarin sipas sesionit përpara pranimit. Më parë shoferi i gabuar merrte të njëjtin 409 si për një vend të zënë. Përshtata edhe pritshmërinë përkatëse në testin e Javës 12. Funksioni SQL ruan kontrollin e pronësisë dhe bllokimin e udhëtimit.

## Prova 1 — Testet dhe ndërtimi

Baza ishte `9789bbfa24a037816c6bff4b9e07ad5d3dd5ffe5`. Versioni i testuar dhe i publikuar me ridizajnimin është `029a3bf6d60ea939634a1b1431e070476b7caaac`. Pas `npm ci`, komanda `npm test` ekzekutoi [tri testet](tests/java-14.test.cjs). Kaluan 3/3, `npm run lint` dhe [npm run build](evidence/java-14/build.txt) me TypeScript. Nuk ka skript typecheck më vete.

U7 është Gjilan → AAB me pronar Dritonin, një vend dhe K2 të Artës në pritje. Çdo rast fillon me të dhëna të rivendosura. Testet integruese thërrasin funksionin POST me Request dhe lexojnë Response. Simulohet sesioni GitHub. Profili, pronësia, funksioni PL/pgSQL dhe trigger-i përdorin skemat e projektit në PGlite në memorie. Pas veprimit bëhet SELECT i ri. Nuk janë teste unitare apo prova OAuth përmes rrjetit.

| Rasti | Gjendja dhe veprimi | Pritshmëria | Rezultati real pas rileximit | Niveli i provës |
| --- | --- | --- | --- | --- |
| 1 · Pranimi i vlefshëm | Dritoni pranon K2 | 200, pranim dhe 0 vende | 200, K2 e_pranuar, 0 vende dhe një njoftim | Integrim API + SQL |
| 2 · Vendi i fundit është zënë | Dy kërkesa në pritje. Dritoni pranon K1 pastaj provon K2 | 200 pastaj 409, vetëm një pranim | 200 dhe 409, K1 e_pranuar, K2 ne_pritje, 0 vende | Integrim API + SQL |
| 3 · Shoferi tjetër nuk ka leje | Beni i U9 provon K2 në U7 me ID të Dritonit në trupin e kërkesës | 403, pa ndryshim | 403, K2 ne_pritje, 1 vend | Integrim API + SQL |

Përkohësisht në `schema-java12.sql` zëvendësova `SET vende = vende - 1` me `SET vende = vende`. [Testi 1 dështoi](evidence/java-14/gabimi.txt) sepse K2 u pranua por mbeti 1 vend në vend të 0. Riktheva skedarin origjinal dhe [ritestimi kaloi](evidence/java-14/ritestimi.txt).

Kontrolli lokal ishte manual. [Workflow](.github/workflows/kontrolli.yml) automatizon instalimin, testet, lint dhe build me Node 22. Dështimi ndal hapat vijues të CI. Vercel ka proces të veçantë publikimi. [GitHub Actions](https://github.com/alberinastublla/rideshare-mobile/actions/runs/50128028956) përfundoi me sukses për `029a3bf`.

## Prova 2 — Demonstrimi publik

[RideShare në Vercel](https://rideshare-mobile-two.vercel.app) u verifikua me SHA `029a3bf6d60ea939634a1b1431e070476b7caaac`. Publikimi i parë përdorte dosjen e vjetër aplikacioni. Pas përzgjedhjes së rrënjës së repository-t, Vercel ndërtoi të njëjtin commit të kontrolluar nga CI. Chrome shfaqi 7 udhëtime në gjerësi 320, 390, 430, 768 dhe 1440 px. Kaluan filtrimi, hapja e detajeve dhe leximi offline. Shih [telefonin e emuluar](evidence/java-14/ride-mobile.png), [desktopin](evidence/java-14/ride-desktop.png) dhe [kontrollet](evidence/java-14/publikimi.txt).

### Testimi fizik në iPhone · GitHub OAuth

Gjatë hyrjes nga iPhone, GitHub shfaqi “The redirect_uri is not associated with this application.” Prova u ndal para kthimit te RideShare. Në Production, si lista e ofruesve të NextAuth ashtu edhe kërkesa e autorizimit dërguan `https://rideshare-mobile-two.vercel.app/api/auth/callback/github`. Në një sesion të ri Chrome arrita deri te formulari i GitHub. Kjo nuk provon përfundimin e hyrjes.

Konfigurimi i ofruesit dhe rruga e autentikimit janë identike në të dyja dosjet. Nuk u gjet dëshmi që ndryshimi i Root Directory shkaktoi gabimin. NextAuth v4 përdorte domenin e kërkesës në Vercel. Për të fiksuar adresën publike, u vendos `NEXTAUTH_URL=https://rideshare-mobile-two.vercel.app` vetëm në Production. Nuk u ndryshuan kredencialet ose kontrollet e hyrjes.

Klienti OAuth është i njëjtë si në zhvillimin lokal. Adresa e regjistruar në GitHub mbetet për t’u verifikuar nga pronarja. Te [OAuth Apps](https://github.com/settings/developers) duhet hapur klienti i RideShare, kontrolluar fusha **Authorization callback URL** dhe ruajtur adresa e plotë e mësipërme me **Update application**. Për zhvillimin lokal rekomandohet klient i veçantë. Ritestimi në Safari privat duhet të nisë nga Paneli im dhe të përfundojë me hapjen e profilit pas kthimit nga GitHub.

Prova në telefon fizik mbetet e hapur. Duhet të hyj me dy llogari prove, të kërkoj si Arta dhe të pranoj si Dritoni. Pas rifreskimit pres pranim dhe 0 vende në të dyja pamjet. Ky rezultat ende nuk është vëzhguar në telefon.

## Prova 3 — Udhëzimet në README

Nga rrënja `rideshare-mobile/` përdor `npm ci`, zbato skemat sipas [README](README.md), pastaj `npm run dev`. Në .env.local duhen DATABASE_URL, GITHUB_ID, GITHUB_SECRET, NEXTAUTH_SECRET dhe NEXTAUTH_URL. README përshkruan provën në pamjen e sinkronizimit me dy sesione.

## Kufizimet dhe hapi i ardhshëm

Mbeten hyrja reale përmes GitHub dhe prova në telefon me dy llogari. Gjatë ridizajnimit kaloi edhe testi i Javës 12 me rreshta fiktivë unikë në Neon. Skripti konfirmoi pastrimin e tyre. Nuk u ritestuan të gjitha rrjedhat e javëve të kaluara.

## Përdorimi i AI

Codex ndihmoi me analizën, ndryshimet, testet, ekzekutimin lokal, emulimin dhe dokumentimin. Dëshmitë janë rezultate të ekzekutimeve nga agjenti. Verifikimi personal i studentes në telefon mbetet për t’u kryer.
