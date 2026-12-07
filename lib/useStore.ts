"use client";

import { useEffect, useState } from "react";
import { loadStores, type Store } from "./api";
import { openStatus, type OpenStatus } from "./hours";
import { DEFAULT_HOURS, SITE } from "./site";

/** The flagship store as the database has it, with the site's details until it loads. */
const FALLBACK: Store = {
  id: "",
  name: SITE.name,
  address_line1: SITE.address.line1,
  city: SITE.address.city,
  state: SITE.address.state,
  zip: SITE.address.zip,
  phone: SITE.phone,
  hours: DEFAULT_HOURS,
};

let shared: Promise<Store[]> | null = null;

export function useStores(): { stores: Store[]; main: Store; loaded: boolean } {
  const [stores, setStores] = useState<Store[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let live = true;
    shared ??= loadStores().catch(() => {
      shared = null;
      return [];
    });
    shared.then((s) => {
      if (live) {
        setStores(s);
        setLoaded(true);
      }
    });
    return () => {
      live = false;
    };
  }, []);
  return { stores, main: stores[0] ?? FALLBACK, loaded };
}

/** Open or closed right now, refreshed every minute. Null until mounted (no server/client mismatch). */
export function useOpenStatus(): OpenStatus | null {
  const { main } = useStores();
  const [status, setStatus] = useState<OpenStatus | null>(null);
  useEffect(() => {
    const tick = () => setStatus(openStatus(main.hours, SITE.timeZone));
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, [main]);
  return status;
}
