# RideShare — Java 14

## Çfarë ndërtova

Java 13 trajtoi performancën e listës. Këtë javë shtova prova të përsëritshme për pranimin e një kërkese. Te `src/app/api/udhetimet/[id]/gjendja/route.ts` serveri kontrollon pronarin sipas sesionit përpara pranimit. Më parë shoferi i gabuar merrte të njëjtin 409 si për një vend të zënë. Përshtata edhe pritshmërinë përkatëse në testin e Javës 12. Funksioni SQL ruan kontrollin e pronësisë dhe bllokimin e udhëtimit.

## Prova 1 — Testet dhe ndërtimi

Nisa nga Java 13 (`9789bbf`). Versioni i përdorur në provën fizike është [cb619ddb15930f22e638860330d821b242004d31](https://github.com/alberinastublla/rideshare-mobile/commit/cb619ddb15930f22e638860330d821b242004d31). Nga rrënja e projektit ekzekutova `npm ci`, `npm test`, `npm run lint` dhe `npm run build`. Kaluan të pesë [testet integruese](tests/java-14.test.cjs), lint dhe ndërtimi me kontrollin TypeScript. Tabela përmbledh tri rastet e kërkuara.

U7 është Gjilan → AAB me pronar Dritonin, një vend dhe K2 të Artës në pritje. Çdo rast fillon me të dhëna të rivendosura. Testet integruese thërrasin funksionin POST me Request dhe lexojnë Response. Simulohet sesioni GitHub. Profili, pronësia, funksioni PL/pgSQL dhe trigger-i përdorin skemat e projektit në PGlite në memorie. Pas veprimit bëhet SELECT i ri. Nuk janë teste unitare apo prova OAuth përmes rrjetit.

| Rasti | Gjendja dhe veprimi | Pritshmëria | Rezultati real pas rileximit | Niveli i provës |
| --- | --- | --- | --- | --- |
| 1 · Pranimi i vlefshëm | Dritoni pranon K2 | 200, pranim dhe 0 vende | 200, K2 e_pranuar, 0 vende dhe një njoftim | Integrim API + SQL |
| 2 · Vendi i fundit është zënë | Dy kërkesa në pritje. Dritoni pranon K1 pastaj provon K2 | 200 pastaj 409, vetëm një pranim | 200 dhe 409, K1 e_pranuar, K2 ne_pritje, 0 vende | Integrim API + SQL |
| 3 · Shoferi tjetër nuk ka leje | Beni i U9 provon K2 në U7 me ID të Dritonit në trupin e kërkesës | 403, pa ndryshim | 403, K2 ne_pritje, 1 vend | Integrim API + SQL |

Përkohësisht në `schema-java12.sql` zëvendësova `SET vende = vende - 1` me `SET vende = vende`. [Testi 1 dështoi](evidence/java-14/gabimi.txt) sepse K2 u pranua por mbeti 1 vend në vend të 0. Riktheva skedarin origjinal dhe [ritestimi kaloi](evidence/java-14/ritestimi.txt).

Kontrolli lokal ishte manual. [Workflow](.github/workflows/kontrolli.yml) automatizon instalimin, testet, lint dhe build me Node 22. Dështimi ndal hapat vijues të CI. Vercel ka proces të veçantë publikimi. [GitHub Actions](https://github.com/alberinastublla/rideshare-mobile/actions/runs/50140107981) përfundoi me sukses për `cb619dd`. Kontrollova që Vercel Production publikoi të njëjtën SHA.

## Prova 2 — Demonstrimi publik

### Prova fizike me dy llogari GitHub · 17 dhjetor 2026

Në [RideShare në Vercel](https://rideshare-mobile-two.vercel.app), në iPhone me Safari dhe dy llogari të ndryshme GitHub, testova [udhëtimin 1](https://rideshare-mobile-two.vercel.app/udhetimi/1/sinkronizim), Prishtinë → AAB, nisja në 08:00. Si udhëtare kërkova një vend. Pas korrigjimit të pronësisë, **K-76** u shfaq në panelin e shoferit. Nga llogaria e shoferit e pranova kërkesën. Në sesionin e udhëtares mora njoftimin **N-27** për pranimin.

| Kontrolli | Rezultati i provës publike |
| --- | --- |
| Para pranimit | K-76 në pritje, 2 vende të lira |
| Pas pranimit | K-76 `e_pranuar`, **1 vend i lirë** |
| Njoftimi | N-27 u krijua në 20:39:54 CET për udhëtaren e K-76. U regjistrua vetëm një njoftim pranimi. |
| Pas rifreskimit në iPhone | Si në pamjen e shoferit, ashtu edhe në atë të udhëtares, K-76 shfaqej e pranuar dhe kishte **1 vend të lirë**. |
| Rileximet në 20:42 dhe 20:46 CET | Neon dhe API-ja publike `/api/udhetimet` (HTTP 200) treguan **1 vend të lirë** në të dyja kontrollet. |

[Kontrolli i parë](evidence/java-14/K76-N27.json) dhe [rileximi i dytë](evidence/java-14/K76-N27-rilexim.json) konfirmojnë uljen me një vend krahasuar me gjendjen para pranimit (2 → 1). N-27 i përket udhëtares së K-76. Në momentin e rileximit njoftimi figuronte ende si i palexuar. Në rastin e automatizuar U7 kishte vetëm një vend, prandaj pas pranimit mbetën zero.

### Publikimi dhe provat paraprake

Versioni i ridizajnuar u publikua fillimisht me SHA `029a3bf`. Publikimi i parë përdorte dosjen e vjetër aplikacioni. Pas përzgjedhjes së rrënjës së repository-t, Vercel ndërtoi të njëjtin commit të kontrolluar nga CI. Chrome shfaqi 7 udhëtime në gjerësi 320, 390, 430, 768 dhe 1440 px. Kaluan filtrimi, hapja e detajeve dhe leximi offline. Shih [telefonin e emuluar](evidence/java-14/ride-mobile.png), [desktopin](evidence/java-14/ride-desktop.png) dhe [kontrollet](evidence/java-14/publikimi.txt).

### Testimi fizik në iPhone · GitHub OAuth

Gjatë hyrjes nga iPhone, GitHub shfaqi “The redirect_uri is not associated with this application.” Prova u ndal para kthimit te RideShare. Në Production, si lista e ofruesve të NextAuth ashtu edhe kërkesa e autorizimit dërguan `https://rideshare-mobile-two.vercel.app/api/auth/callback/github`. Në një sesion të ri Chrome arrita deri te formulari i GitHub. Kjo nuk provon përfundimin e hyrjes.

Konfigurimi i ofruesit dhe rruga e autentikimit janë identike në të dyja dosjet. Nuk u gjet dëshmi që ndryshimi i Root Directory shkaktoi gabimin. NextAuth v4 përdorte domenin e kërkesës në Vercel. Për të fiksuar adresën publike, u vendos `NEXTAUTH_URL=https://rideshare-mobile-two.vercel.app` vetëm në Production. Kontrollet e hyrjes mbetën aktive.

Gabimi u përsërit në iPhone me dy llogari GitHub. Prova me butonin “Hyr me GitHub” tregoi që versioni publik hapte **RideShare Java 5 – Alberina**, ndërsa callback-u publik ishte konfiguruar te **RideShare Production**. Shkaku ishte zgjedhja e klientit të gabuar. Vendosja e NEXTAUTH_URL nuk e ndryshoi klientin.

Në Vercel Production u përditësua `GITHUB_ID` dhe pronarja ruajti `GITHUB_SECRET` të të njëjtit aplikacion OAuth. U ripublikua commit-i `94a6564e66def3e14af6438048252a72a882fa22` i verifikuar nga [GitHub Actions](https://github.com/alberinastublla/rideshare-mobile/actions/runs/50130568454). Sekretet nuk u përfshinë në repository. Ndryshimi i konfigurimit nuk kërkoi ndryshime në kodin e aplikacionit.

Pas publikimit, në dy sesione Chrome me emulim iPhone 13, hyrja nga paneli dhe nga pamja e sinkronizimit hapi [RideShare Production në GitHub](evidence/java-14/oauth-login.png). Të dyja kërkesat dërguan identifikuesin e ri dhe callback-un e saktë. Lista publike shfaqi 7 udhëtime, leximi offline funksionoi dhe API-ja e mbrojtur ktheu 401 pa sesion. Shih [dëshminë e ritestimit](evidence/java-14/oauth.txt).

**Ritestimi fizik kaloi për një llogari.** Në Safari privat në iPhone hapa panelin, u identifikova me GitHub dhe u ktheva te profili im në RideShare. Gabimi i adresës së kthimit nuk u përsërit.

### Kërkesa që mungonte në panelin e shoferit

Në provën e parë, para korrigjimit, udhëtarja dërgoi kërkesën, por shoferi nuk e pa pas rifreskimit. Leximi në Neon tregoi se kërkesa ishte ruajtur me statusin `ne_pritje` për udhëtimin 1, Prishtinë – AAB në 08:00. Llogaritë GitHub kishin role të ndryshme dhe udhëtarja kishte kërkesa të mëparshme në të njëjtin profil. Udhëtimi 1 i përkiste një profili fiktiv nga skema e Javës 5. Paneli shfaq vetëm kërkesat për udhëtimet në pronësi të shoferit të identifikuar. Sistemi krijonte njoftim vetëm për udhëtaren pas pranimit.

Me miratim, në Neon u ndryshua pronari vetëm për udhëtimin 1. U caktua pronari i udhëtimeve 2 dhe 10–13 dhe iu krijua njoftimi i munguar. Rileximi konfirmoi pronarin dhe marrësin e saktë, statusin në pritje dhe 2 vende të lira. Kërkesa ekzistuese nuk u pranua gjatë korrigjimit.

Kërkesa e re dhe njoftimi për pronarin ruhen në të njëjtin veprim SQL. Serveri kontrollon rolin dhe identitetin e pronarit. Njoftimi i shoferit shfaqet vetëm për kërkesat në pritje të udhëtimeve të tij. Paneli aktiv rifreskohet çdo 5 sekonda dhe pas rilidhjes.

Në ritestim kaluan 5/5 teste, përfshirë dy provat e reja për njoftimet dhe pronarin fiktiv. [Testi HTTP me Neon](evidence/java-14/neon-sinkronizim.json) konfirmoi që shoferi tjetër nuk sheh kërkesat ose njoftimet. Në [dy sesione Chrome me emulim iPhone 13](evidence/java-14/flow.txt), me server lokal, identitete testuese dhe Neon, udhëtarja kërkoi vendin e fundit. Kërkesa u shfaq automatikisht në panel dhe shoferi mori njoftim. Pas pranimit nga paneli, udhëtarja mori konfirmimin dhe njoftimin. Pas rifreskimit të dyja pamjet treguan pranim dhe 0 vende. Rreshtat e provës u pastruan.

## Prova 3 — Udhëzimet në README

Nga rrënja `rideshare-mobile/` përdor `npm ci`, zbato skemat sipas [README](README.md), pastaj `npm run dev`. Në .env.local duhen DATABASE_URL, GITHUB_ID, GITHUB_SECRET, NEXTAUTH_SECRET dhe NEXTAUTH_URL. README përshkruan provën në pamjen e sinkronizimit me dy sesione.

## Kufizimet dhe hapi i ardhshëm

Rezultati i të dyja pamjeve pas rifreskimit përputhej me gjendjen e ruajtur në Neon dhe të kthyer nga API-ja publike. Gjatë ridizajnimit kaloi edhe testi i Javës 12 me rreshta fiktivë unikë në Neon. Skripti konfirmoi pastrimin e tyre. Nuk u ritestuan të gjitha rrjedhat e javëve të kaluara.

## Përdorimi i AI

Codex ndihmoi me analizën, ndryshimet, testet, ekzekutimin lokal, emulimin dhe dokumentimin. Personalisht testova hyrjen dhe rezervimin me dy llogari në iPhone, pranova K-76 dhe verifikova marrjen e N-27. Codex kontrolloi lidhjen e kërkesës me njoftimin dhe numrin e vendeve me lexim nga Neon dhe API-ja publike.
