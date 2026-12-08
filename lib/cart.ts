"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * The basket, kept on this device. Only item ids and quantities matter to the
 * order — the database prices every line itself — so the name and price kept
 * here are for display only.
 */

export interface CartLine {
  item_id: string;
  sku: string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
}

const KEY = "mp-cart";
const EVENT = "mp-cart-change";

function read(): CartLine[] {
  try {
    const v = localStorage.getItem(KEY);
    const parsed = v ? (JSON.parse(v) as CartLine[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(lines: CartLine[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch { /* private mode: the basket lasts until the tab closes */ }
  window.dispatchEvent(new Event(EVENT));
}

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setLines(read());
    sync();
    setReady(true);
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const add = useCallback((l: Omit<CartLine, "quantity">, qty = 1) => {
    const cur = read();
    const hit = cur.find((x) => x.item_id === l.item_id);
    if (hit) hit.quantity = Math.min(20, hit.quantity + qty);
    else cur.push({ ...l, quantity: Math.min(20, qty) });
    write(cur);
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    const cur = read()
      .map((x) => (x.item_id === id ? { ...x, quantity: Math.max(0, Math.min(20, qty)) } : x))
      .filter((x) => x.quantity > 0);
    write(cur);
  }, []);

  const clear = useCallback(() => write([]), []);

  const count = lines.reduce((a, l) => a + l.quantity, 0);
  const subtotal = Math.round(lines.reduce((a, l) => a + l.price * l.quantity, 0) * 100) / 100;
  return { lines, ready, add, setQty, clear, count, subtotal };
}
