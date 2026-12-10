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
