"use client";

import { useEffect, useState } from "react";
import { KartaUdhetimi } from "./KartaUdhetimi";
import type { Udhetim } from "../lib/udhetimet";

function normalizo(tekst: string) {
  return tekst.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("sq");
}

export default function ListaUdhetimeve({ udhetimet }: { udhetimet: Udhetim[] }) {
  const [filtri, setFiltri] = useState("");
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    const serviceWorker = navigator.serviceWorker;
    function saveSnapshot() {
      serviceWorker.controller?.postMessage({
        type: "save-public-trips",
        trips: udhetimet,
      });
    }

    serviceWorker.addEventListener("controllerchange", saveSnapshot);
    saveSnapshot();
    return () => serviceWorker.removeEventListener("controllerchange", saveSnapshot);
  }, [udhetimet]);

  const kerkimi = normalizo(filtri.trim());
  const rezultatet = udhetimet.filter(({ nisja, destinacioni }) =>
    normalizo(`${nisja} ${destinacioni}`).includes(kerkimi)
  );

  if (udhetimet.length === 0) return <p>Nuk ka udhëtime për momentin.</p>;

  return (
    <>
      <label htmlFor="filtri-udhetimeve">Filtro sipas nisjes ose destinacionit</label>
      <input
        id="filtri-udhetimeve"
        type="search"
        value={filtri}
        onChange={(event) => setFiltri(event.target.value)}
      />
      <div className="trip-list">
        {rezultatet.map((udhetimi) => (
          <KartaUdhetimi key={udhetimi.id} udhetim={udhetimi} />
        ))}
      </div>
      {rezultatet.length === 0 && <p role="status">Nuk u gjet asnjë udhëtim.</p>}
    </>
  );
}
