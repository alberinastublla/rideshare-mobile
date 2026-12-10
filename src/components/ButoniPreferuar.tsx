"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function ButoniPreferuar({ udhetimiId }: { udhetimiId: string }) {
  const [preferuar, setPreferuar] = useState(false);
  const [dukeRuajtur, setDukeRuajtur] = useState(false);
  const [dukeNgarkuar, setDukeNgarkuar] = useState(true);
  const [duhetHyrje, setDuhetHyrje] = useState(false);
  const [gabim, setGabim] = useState("");
  const dukeKryer = useRef(false);
  const endpoint = `/api/preferuarat?udhetimiId=${encodeURIComponent(udhetimiId)}`;

  useEffect(() => {
    const controller = new AbortController();

    async function kontrollo() {
      setDukeNgarkuar(true);
      setGabim("");
      setDuhetHyrje(false);
      try {
        const res = await fetch(endpoint, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (res.status === 401) {
          setDuhetHyrje(true);
          return;
        }
        if (!res.ok) throw new Error("Nuk u lexuan të preferuarat.");

        const data = await res.json();
        if (!controller.signal.aborted) setPreferuar(data.preferuar === true);
      } catch {
        if (!controller.signal.aborted) setGabim("Nuk u lexua gjendja. Rifresko faqen.");
      } finally {
        if (!controller.signal.aborted) setDukeNgarkuar(false);
      }
    }

    kontrollo();
    return () => controller.abort();
  }, [endpoint]);

  async function ndrysho() {
    if (dukeKryer.current || dukeNgarkuar) return;

    dukeKryer.current = true;
    const mePare = preferuar;
    const synimi = !mePare;
    setGabim("");
    setPreferuar(synimi);
    setDukeRuajtur(true);

    try {
      const res = synimi
        ? await fetch("/api/preferuarat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ udhetimiId }),
          })
        : await fetch(endpoint, { method: "DELETE" });

      if (!res.ok) throw new Error("Përditësimi dështoi.");
    } catch {
      setPreferuar(mePare);
      setGabim("Përditësimi dështoi. Provo përsëri.");
    } finally {
      dukeKryer.current = false;
      setDukeRuajtur(false);
    }
  }

  if (duhetHyrje) return <p><Link href="/panel">Hyr për të ruajtur udhëtimin</Link></p>;

  return (
    <section>
      <button
        className="action"
        type="button"
        aria-pressed={preferuar}
        onClick={ndrysho}
        disabled={dukeNgarkuar || dukeRuajtur}
      >
        {dukeNgarkuar
          ? "Duke kontrolluar…"
          : dukeRuajtur
            ? "Duke ruajtur…"
            : preferuar
              ? "Hiqe nga të preferuarat"
              : "Ruaj udhëtimin te të preferuarat"}
      </button>
      {gabim && <p role="alert">{gabim}</p>}
    </section>
  );
}
