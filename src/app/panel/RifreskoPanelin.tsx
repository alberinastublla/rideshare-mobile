"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RifreskoPanelin() {
  const router = useRouter();
  useEffect(() => {
    function rifresko() {
      if (!document.hidden && navigator.onLine) router.refresh();
    }
    const timer = window.setInterval(rifresko, 5000);
    document.addEventListener("visibilitychange", rifresko);
    window.addEventListener("online", rifresko);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", rifresko);
      window.removeEventListener("online", rifresko);
    };
  }, [router]);
  return null;
}
