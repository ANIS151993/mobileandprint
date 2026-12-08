"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Gamepad2, Laptop, Package, Paperclip, ShoppingBag, Smartphone, type LucideIcon } from "lucide-react";
import type { Product } from "@/lib/api";
import { useCart } from "@/lib/cart";

/** Stored pictures may be paths on wefixallusa.com, or full https addresses. */
export function productImage(p: Pick<Product, "images">): string | null {
  const src = p.images?.[0];
  if (!src) return null;
  if (/^https:\/\//.test(src)) return src;
  if (src.startsWith("/")) return `https://wefixallusa.com${src}`;
  return null;
}

export function deptIcon(p: Pick<Product, "department" | "category_name">): LucideIcon {
  const c = p.category_name.toLowerCase();
  if (/laptop/.test(c)) return Laptop;
  if (/console|gaming/.test(c)) return Gamepad2;
  if (/phone/.test(c)) return Smartphone;
  if (p.department === "office") return Paperclip;
  if (p.department === "accessories") return Package;
  return ShoppingBag;
}

export function ProductImage({ p, className = "" }: { p: Product; className?: string }) {
  const [broken, setBroken] = useState(false);
  const src = productImage(p);
  const Icon = deptIcon(p);
  if (!src || broken) {
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400 ${className}`}>
        <Icon className="h-14 w-14" strokeWidth={1.3} />
      </div>
    );
  }
  return (
    <div className={`bg-white ${className}`}>
      <img src={src} alt={p.name} loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-contain p-4" />
    </div>
  );
}

export function StockBadge({ p }: { p: Product }) {
  return p.stock_quantity > 0 ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> In stock
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Ask about stock
    </span>
  );
}

export function ConditionBadge({ p }: { p: Product }) {
  if (p.grade === "refurbished") {
    return <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">Refurbished</span>;
  }
  if (p.department === "devices") {
    return <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">New</span>;
  }
  return null;
}

/** "Add to basket", with a moment of confirmation. */
export function AddButton({ p, qty = 1, className = "" }: { p: Product; qty?: number; className?: string }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        add({ item_id: p.item_id, sku: p.sku, name: p.name, price: p.price, image: productImage(p) }, qty);
        setDone(true);
        window.setTimeout(() => setDone(false), 1400);
      }}
      className={`btn ${done ? "bg-emerald-600 text-white" : "bg-brand-navy text-white hover:bg-brand-blue"} ${className}`}
    >
      {done ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
      {done ? "Added" : "Add to basket"}
    </motion.button>
  );
}
