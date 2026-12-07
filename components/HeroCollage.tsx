"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Coffee, Printer, Wrench } from "lucide-react";
import { DepthStack } from "./Photo";
import { PHOTOS } from "@/lib/photos";

/** The home hero's photo collage: three layers that shift with the pointer. */
export function HeroCollage() {
  const reduce = useReducedMotion();
  const float = (d: number) => (reduce ? undefined : { y: [0, d, 0] });
  return (
    <DepthStack
      className="mx-auto h-[24rem] w-full max-w-xl sm:h-[30rem] lg:h-[34rem]"
      photos={[
        { src: PHOTOS.printCopier.sm, alt: PHOTOS.printCopier.alt, className: "right-0 top-0 h-[42%] w-[58%]", depth: 18, rotate: 4 },
        { src: PHOTOS.repairBench.src, alt: PHOTOS.repairBench.alt, className: "left-0 top-[22%] h-[52%] w-[78%] z-10", depth: 34, rotate: -2 },
        { src: PHOTOS.cafePour.sm, alt: PHOTOS.cafePour.alt, className: "bottom-0 right-[4%] h-[38%] w-[50%] z-20", depth: 52, rotate: 3 },
      ]}
    >
      <motion.div
        className="absolute -left-3 top-[8%] z-30 flex items-center gap-2 rounded-2xl border border-white/15 bg-brand-navy/70 px-4 py-3 text-sm font-semibold shadow-xl backdrop-blur-md"
        animate={float(-10)}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-orange"><Wrench className="h-4 w-4" /></span>
        Screens · Batteries · Ports
      </motion.div>
      <motion.div
        className="absolute bottom-[30%] -left-2 z-30 hidden items-center gap-2 rounded-2xl border border-white/15 bg-brand-navy/70 px-4 py-3 text-sm font-semibold shadow-xl backdrop-blur-md sm:flex"
        animate={float(8)}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-blue"><Printer className="h-4 w-4" /></span>
        Print · Copy · Scan
      </motion.div>
      <motion.div
        className="absolute -right-2 bottom-[40%] z-30 flex items-center gap-2 rounded-2xl border border-white/15 bg-[#2a1608]/80 px-4 py-3 text-sm font-semibold shadow-xl backdrop-blur-md"
        animate={float(10)}
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#8b5a2b]"><Coffee className="h-4 w-4" /></span>
        Coffee while you wait
      </motion.div>
    </DepthStack>
  );
}
