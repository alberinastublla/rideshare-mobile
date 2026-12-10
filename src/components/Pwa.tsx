"use client";

import { useEffect } from "react";

export default function Pwa() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  }, []);

  return (
    <aside style={{ padding: "1rem" }}>
      <a href="/offline.html">
        Lista për lexim pa internet
      </a>
      <p>
        Kopja e ruajtur mund të jetë e vjetër.
        Këtu nuk konfirmohen rezervime.
      </p>
    </aside>
  );
}
