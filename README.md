# rideshare-mobile

RideShare për udhëtime fiktive drejt AAB-së. Nise projektin nga rrënja
e repository-t.

```sh
npm ci
npm run dev
```

Në `.env.local` konfiguro `DATABASE_URL`, `GITHUB_ID`, `GITHUB_SECRET`,
`NEXTAUTH_SECRET` dhe `NEXTAUTH_URL`. Për hyrjen lokale, konfiguro callback-un
e GitHub OAuth në `http://localhost:3000/api/auth/callback/github`.
Mbaji vlerat e konfigurimit jashtë Git-it.

Për një databazë të re testimi zbato skriptet sipas këtij rendi:
`schema.sql`, `schema-java05.sql`, `schema-java09-java10.sql`,
`schema-java11.sql`, `schema-java12.sql`. Për provën e ndryshimit të orës,
cakto profilin fiktiv të shoferit si pronar të udhëtimit 2.

```sh
npm run lint
npm run build
node tests/java-12-neon.cjs
```

Testi i Neon krijon udhëtime, profile dhe kërkesa fiktive me ID unike
dhe pastron rreshtat e krijuar gjatë ekzekutimit.

Në Vercel, konfiguro rrënjën e projektit te dosja që përmban këtë README
dhe cakto `NEXTAUTH_URL` te adresa publike. Callback-u GitHub OAuth duhet
të përdorë atë adresë me prapashtesën `/api/auth/callback/github`.

Për auditim të performancës, përdor `npm run build` dhe më pas
`npm run start -- -H 127.0.0.1 -p 3413`. Kushtet, matjet dhe provat e
regresionit gjenden te [raporti i Javës 13](java-13.md).

## Java 14 · Testimi dhe demonstrimi

Përdor Node.js 22.21, npm dhe PostgreSQL në Neon. Nga rrënja
`rideshare-mobile/` ndiq instalimin dhe rendin e skemave më sipër.
Për OAuth lokal përdor `NEXTAUTH_URL` sipas origjinës lokale. Në Production
përdor [RideShare në Vercel](https://rideshare-mobile-two.vercel.app).
Përdor konfigurime OAuth me callback përkatës për secilin mjedis.

```sh
npm ci
npm test
npm run lint
npm run build
npm start
```

`npm test` ekzekuton pesë prova integrimi në PGlite në memorie pa .env.
Ato ngarkojnë skemat reale, simulojnë identitetin e sesionit dhe thërrasin
POST të Next.js. Kontrollojnë statusin HTTP dhe rilexojnë rreshtat me SQL.
Dy provat shtesë kontrollojnë njoftimet gjatë rezervimit dhe bllokimin e
kërkesave për një pronar fiktiv pa identitet GitHub. Për provën me llogari
reale përdor udhëtim me pronar të identifikuar dhe rol shofer.
Kontrolli TypeScript kryhet gjatë build-it. Actions i përsërit kontrollet
në push dhe pull request. Për testin e veçantë të Javës 12 përdor vetëm
një degë Neon testuese sepse ai shkruan në databazën e konfiguruar.

### Prova në telefon

1. Në Vercel kontrollo që Source i Production përputhet me SHA-në e
   ekzekutimit të suksesshëm në Actions. Hap URL-në publike në Chrome
   normal dhe në një skedë private ose në një shfletues tjetër.
2. Hyr përmes GitHub me dy llogari prove. Arta duhet të ketë rolin
   `udhetar` dhe Dritoni `shofer`. Administratori cakton në databazë
   `udhetimet.shofer_id` të udhëtimit fiktiv sa `profilet.github_id`
   të Dritonit. Përdor një udhëtim me një vend dhe pa kërkesë nga Arta.
   U7 dhe K2 janë etiketa lokale të testeve.
3. Në të dy sesionet hap të njëjtën pamje
   `/udhetimi/<id>/sinkronizim` me ID-në reale të provës.
   Si Arta shtyp “Kërko një vend”. Verifiko pritjen dhe një vend të lirë.
4. Si Dritoni gjej kërkesën e Artës dhe shtyp “Prano kërkesën”.
   Rifresko të dyja pamjet. Kontrollo pranimin, “Vendi u konfirmua”
   te Arta dhe 0 vende në të dyja pamjet.
5. Shëno SHA-në, datën, telefonin, shfletuesin dhe rezultatet në raport.
   Ruaj vetëm pamje pa identifikues personalë.
