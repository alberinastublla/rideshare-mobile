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
    <main className="home">
      <section className="hero">
        <h1>Udhëto drejt AAB-së</h1>
        <p>Gjej nisjen tënde dhe ndaj rrugën me të tjerët.</p>
      </section>
      <Suspense fallback={<p role="status">Po ngarkohen udhëtimet…</p>}>
        <Udhetimet />
      </Suspense>
    </main>
  );
}
