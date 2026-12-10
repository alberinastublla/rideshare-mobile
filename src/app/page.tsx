import Link from "next/link";
import { Suspense } from "react";
import ListaUdhetimeve from "../components/ListaUdhetimeve";
import { lexoUdhetimet, type Udhetim } from "../lib/udhetimet";

export const dynamic = "force-dynamic";

async function Udhetimet() {
  let udhetimet: Udhetim[];
  try {
    udhetimet = await lexoUdhetimet();
  } catch {
    return (
      <>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="action" href="/">Provo përsëri</a>
      </>
    );
  }

  return <ListaUdhetimeve udhetimet={udhetimet} />;
}

export default function Home() {
  return (
    <main>
      <h1>RideShare · Udhëtimet për AAB</h1>
      <p><Link href="/panel" prefetch={false}>Hyr / Paneli im</Link></p>
      <p>Burimi: Neon · të dhëna fiktive për ushtrime</p>
      <Suspense fallback={<p role="status">Po ngarkohen udhëtimet…</p>}>
        <Udhetimet />
      </Suspense>
    </main>
  );
}
