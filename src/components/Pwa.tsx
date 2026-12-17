"use client";

import { useEffect } from "react";
import Link from "next/link";
import Icon from "./Icon";

export default function Pwa() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  }, []);

  return (
    <header>
      <nav aria-label="Navigimi kryesor">
        <Link href="/" className="brand"><Icon name="route" />RideShare</Link>
        <a className="saved" href="/offline.html" aria-label="Lista për lexim pa internet">
          <Icon name="download" /><span>Pa internet</span>
        </a>
        <Link className="profile" href="/panel" prefetch={false}><Icon name="person" />Paneli im</Link>
      </nav>
    </header>
  );
}
