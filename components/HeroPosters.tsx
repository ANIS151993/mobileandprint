"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const POSTERS = [
  { src: "/images/phone-repair.webp", alt: "Cell phones repair and accessories" },
  { src: "/images/print-copy.webp", alt: "Print and copy" },
  { src: "/images/office-supplies.webp", alt: "Office supplies and more" },
];

/** The shop's posters as a fanned, slowly shuffling deck. */
export function HeroPosters() {
  const [top, setTop] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setTop((i) => (i + 1) % POSTERS.length), 4200);
    return () => clearInterval(t);
  }, [reduce]);

  const order = POSTERS.map((_, k) => (top + k) % POSTERS.length);

  return (
    <div className="relative mx-auto h-[25rem] w-full max-w-md sm:h-[32rem] lg:h-[36rem]">
      {/* Floating chips */}
      <motion.div
        className="absolute -left-2 top-10 z-30 hidden rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold backdrop-blur-md sm:block"
        animate={reduce ? undefined : { y: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="text-brand-yellow">●</span> Screens · Batteries · Ports
      </motion.div>
      <motion.div
        className="absolute -right-2 bottom-16 z-30 hidden rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold backdrop-blur-md sm:block"
        animate={reduce ? undefined : { y: [0, 10, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        ☕ Coffee while you wait
      </motion.div>

      <AnimatePresence initial={false}>
        {order.map((idx, depth) => {
          const p = POSTERS[idx];
          return (
            <motion.button
              type="button"
              key={p.src}
              onClick={() => setTop((top + 1) % POSTERS.length)}
              aria-label={`Show next poster (now: ${POSTERS[top].alt})`}
              className="absolute left-1/2 top-1/2 h-[88%] w-auto cursor-pointer overflow-hidden rounded-[26px] border border-white/15 shadow-2xl shadow-black/50 outline-none focus-visible:ring-4 focus-visible:ring-brand-yellow/60"
              style={{ zIndex: 10 - depth, aspectRatio: "1824 / 2336" }}
              initial={false}
              animate={{
                x: `calc(-50% + ${depth * 34}px)`,
                y: `calc(-50% + ${depth * 14}px)`,
                rotate: depth * 6 - 3,
                scale: 1 - depth * 0.07,
                opacity: depth > 2 ? 0 : 1 - depth * 0.18,
              }}
              transition={{ type: "spring", stiffness: 140, damping: 20 }}
            >
              <img src={p.src} alt={depth === 0 ? p.alt : ""} className="h-full w-full object-cover" draggable={false} />
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
