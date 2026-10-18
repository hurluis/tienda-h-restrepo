"use client";

import { useEffect, useState } from "react";

import { STORE } from "@/shared/config/store";
import { storeStatusAt } from "@/shared/config/store-hours";

import styles from "./visit-store.module.css";

/** "Abierto ahora" según la hora de Colombia. Se calcula en el navegador para no fijarlo en caché. */
export function StoreStatus() {
  const [status, setStatus] = useState<ReturnType<typeof storeStatusAt> | null>(null);
  useEffect(() => {
    const update = () => setStatus(storeStatusAt(new Date(), STORE.schedule));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <p className={`${styles.status} ${status?.open === true ? styles.open : ""}`}>
      {status?.text ?? "Horario de atención"}
    </p>
  );
}
