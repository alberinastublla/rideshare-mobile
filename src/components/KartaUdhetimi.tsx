import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Udhetim } from "@/lib/udhetimet";
import Icon from "./Icon";

export function KartaUdhetimi({ udhetim, signedIn }: { udhetim: Udhetim; signedIn: boolean }) {
  const { id, ora, nisja, destinacioni, vendtakimi, vende } = udhetim;
  const path = "/udhetimi/" + encodeURIComponent(id);
  const card = useRef<HTMLElement>(null);
  const [driver, setDriver] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn || !card.current) return;
    const controller = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      fetch("/api/udhetimet/" + encodeURIComponent(id) + "/gjendja", {
        cache: "no-store", signal: controller.signal,
      }).then(async response => {
        if (response.ok) setDriver((await response.json()).shoferi || "I pacaktuar");
      }).catch(() => {});
    });
    observer.observe(card.current);
    return () => { observer.disconnect(); controller.abort(); };
  }, [id, signedIn]);

  return (
    <article ref={card} className="ride">
      <div className="row">
        <time><Icon name="clock" />{ora}</time>
        <span className={vende ? "badge" : "badge full"}><Icon name="seat" />
          {vende === 0 ? "Pa vende" : vende === 1 ? "1 vend i lirë" : vende + " vende të lira"}
        </span>
      </div>
      <h3>{nisja} <Icon name="arrow" /> {destinacioni}</h3>
      <p><Icon name="pin" />{vendtakimi}</p>
      <div className="row foot">
        <Link className="driver" href={path + "/sinkronizim"} prefetch={false}>
          <Icon name="person" />{driver ? "Shoferi: " + driver : "Shiko shoferin"}
        </Link>
        <Link className="action" href={path} prefetch={false} aria-label={"Shiko detajet për " + nisja}>
          Detajet <Icon name="arrow" />
        </Link>
      </div>
    </article>
  );
}
