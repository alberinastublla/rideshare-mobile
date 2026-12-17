"use client";

import { useEffect, useState } from "react";
import { KartaUdhetimi } from "./KartaUdhetimi";
import Icon from "./Icon";
import { getSession } from "next-auth/react";
import type { Udhetim } from "../lib/udhetimet";

function normalizo(tekst: string) {
  return tekst.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("sq");
}

export default function ListaUdhetimeve({ udhetimet }: { udhetimet: Udhetim[] }) {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    let active = true;
    getSession({ broadcast: false }).then(session => {
      if (active) setSignedIn(Boolean(session?.user));
    }).catch(() => {});
    return () => { active = false; };
  }, []);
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
      <label className="search">
        <Icon name="search" />
        <input aria-label="Filtro sipas nisjes ose destinacionit" placeholder="Kërko qytetin ose destinacionin"
          id="filtri-udhetimeve"
          type="search"
          value={filtri}
          onChange={(event) => setFiltri(event.target.value)}
        />
      </label>
      <h2 className="results">Udhëtimet <span aria-live="polite">{rezultatet.length}</span></h2>
      <div className="trip-list">
        {rezultatet.map((udhetimi) => (
          <KartaUdhetimi signedIn={signedIn} key={udhetimi.id} udhetim={udhetimi} />
        ))}
      </div>
      {rezultatet.length === 0 && <p role="status">Nuk u gjet asnjë udhëtim.</p>}
    </>
  );
}
