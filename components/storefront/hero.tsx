"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

export function Hero() {
  return (
    <section className="relative min-h-[430px] overflow-hidden bg-[#d71920] text-white sm:min-h-[500px]">
      <div className="absolute -left-10 -top-14 size-48 rounded-full border-[26px] border-white/15" />
      <div className="absolute left-[44%] top-8 size-24 rotate-12 border-[14px] border-[#f3cc5a]/80" />
      <div className="page-shell relative grid min-h-[430px] items-center py-14 sm:min-h-[500px] lg:grid-cols-[0.9fr_1.1fr]">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }} className="relative z-20 max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#ffd878]">Sélection nouvelle saison</p>
          <h1 className="mt-4 text-5xl font-extrabold uppercase leading-[0.93] tracking-[-0.04em] sm:text-7xl">Des parfums<br />pour chaque émotion</h1>
          <p className="mt-5 max-w-md text-sm leading-6 text-white/80">Découvrez des signatures olfactives uniques, des accords d&apos;oud précieux et des créations élégantes—conçues pour laisser une empreinte inoubliable.</p>
          <Link href="/store" className="mt-8 inline-flex bg-white px-7 py-4 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#151515] shadow-lg transition-transform hover:-translate-y-0.5">Découvrir la collection</Link>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="absolute inset-y-0 right-0 hidden w-[62%] lg:block">
          <div className="absolute bottom-[-24%] right-[2%] h-[112%] w-[42%] rotate-[7deg]"><Image src="/images/odora-bottle-real.png" alt="Flacon de parfum ODORA" fill priority sizes="34vw" className="object-contain drop-shadow-[0_30px_24px_rgba(60,0,0,0.35)]" /></div>
          <div className="absolute bottom-[-31%] right-[34%] h-[97%] w-[36%] -rotate-[9deg]"><Image src="/images/odora-bottle-real.png" alt="" fill priority sizes="28vw" className="object-contain drop-shadow-[0_30px_24px_rgba(60,0,0,0.28)]" /></div>
          <div className="absolute bottom-[-25%] right-[58%] h-[76%] w-[28%] rotate-[5deg] opacity-95"><Image src="/images/odora-bottle-real.png" alt="" fill priority sizes="22vw" className="object-contain" /></div>
        </motion.div>
        <div className="absolute bottom-[-30%] right-[-12%] h-[105%] w-[70%] lg:hidden"><Image src="/images/odora-bottle-real.png" alt="Flacon de parfum ODORA" fill priority sizes="65vw" className="object-contain opacity-35" /></div>
      </div>
    </section>
  );
}
