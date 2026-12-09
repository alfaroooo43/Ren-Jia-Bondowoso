"use client";

import { motion } from "framer-motion";
import type { Service } from "@/store/useRenJiaStore";

export default function TrackingIllustration({ step, service }: { step: number; service: Service }) {
  return (
    <motion.svg
      viewBox="0 0 72 56"
      className="h-12 w-14 shrink-0"
      fill="none"
      role="img"
      aria-label={step === 1 ? "Staf menyiapkan pesanan" : step === 2 ? "Xiaolongbao sedang dikukus" : step === 3 ? service === "Delivery" ? "Kurir mengantar pesanan" : "Pesanan siap di konter" : "Pesanan selesai"}
      animate={step === 1 ? { y: [0, -2, 0] } : undefined}
      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
    >
      {step === 1 && <>
        <path d="M15 49c1-10 7-16 17-16s16 6 17 16" fill="#7A1315" />
        <path d="M25 35h14l4 14H21l4-14Z" fill="#D4AF37" />
        <path d="M27 15c0-5 4-9 9-9 4 0 7 3 8 7 3 1 4 4 2 7H23c-3-3-1-8 4-9Z" fill="#FFFDF9" stroke="#7A1315" strokeWidth="2" />
        <circle cx="34" cy="23" r="8" fill="#f3cfaa" stroke="#7A1315" strokeWidth="1.5" />
        <path d="M31 23h1m5 0h1m-6 4c1.5 1 3.5 1 5 0" stroke="#7A1315" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M23 37h15v12H23z" fill="#fffdf9" stroke="#7A1315" strokeWidth="1.5" />
        <path d="M27 41h7m-7 4h5" stroke="#D4AF37" strokeWidth="1.6" strokeLinecap="round" />
        <motion.path d="M20 33 17 29m29 4 3-4" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" animate={{ opacity: [.4, 1, .4] }} transition={{ duration: 1.4, repeat: Infinity }} />
      </>}
      {step === 2 && <>
        <motion.g animate={{ y: [0, -8, 0], opacity: [.8, 0, .8] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} stroke="#D4AF37" strokeWidth="2" strokeLinecap="round">
          <path d="M25 16c-4-5 4-6 0-11" /><path d="M36 15c-4-5 4-6 0-11" /><path d="M47 16c-4-5 4-6 0-11" />
        </motion.g>
        <path d="M16 24h40l-3 7H19l-3-7Z" fill="#D4AF37" stroke="#7A1315" strokeWidth="2" />
        <path d="M18 31c0 11 7 18 18 18s18-7 18-18H18Z" fill="#b77b35" stroke="#7A1315" strokeWidth="2" />
        <path d="M22 37h28M25 43h22M28 32v14m8-14v15m8-15v14" stroke="#7A1315" strokeWidth="1.5" opacity=".8" />
        <g fill="#FFFDF9" stroke="#7A1315" strokeWidth="1.5"><circle cx="28" cy="24" r="5" /><circle cx="39" cy="23" r="5" /><circle cx="48" cy="24" r="4" /></g>
        <path d="m25 23 3 2 3-2m5-1 3 2 3-2" stroke="#D4AF37" strokeWidth="1.4" strokeLinecap="round" />
      </>}
      {step === 3 && (service === "Delivery" ? <>
        <motion.g animate={{ x: [0, 3, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}>
          <circle cx="19" cy="44" r="6" fill="#FFFDF9" stroke="#7A1315" strokeWidth="3" /><circle cx="52" cy="44" r="6" fill="#FFFDF9" stroke="#7A1315" strokeWidth="3" />
          <path d="m20 43 9-14h11l10 14H20Zm9-14-4-7h9m8 7 5-5" stroke="#7A1315" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M31 20h15v11H31z" fill="#D4AF37" stroke="#7A1315" strokeWidth="2" />
          <path d="M35 17c0-3 2-5 5-5s5 2 5 5" stroke="#7A1315" strokeWidth="2" strokeLinecap="round" />
          <circle cx="40" cy="23" r="2" fill="#7A1315" />
        </motion.g>
        <path d="M11 49h52" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" />
      </> : <>
        <path d="M10 24h52v25H10z" fill="#f4ead7" stroke="#7A1315" strokeWidth="2" />
        <path d="M7 24h58v6H7z" fill="#7A1315" />
        <motion.g animate={{ y: [0, -1.5, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <path d="M27 31h20l-2 17H29l-2-17Z" fill="#D4AF37" stroke="#7A1315" strokeWidth="2" />
          <path d="M32 31v-3a5 5 0 0 1 10 0v3" stroke="#7A1315" strokeWidth="2" />
        </motion.g>
        <path d="M13 36h9m-9 5h9" stroke="#b77b35" strokeWidth="2" strokeLinecap="round" />
        <path d="M9 49h54" stroke="#7A1315" strokeWidth="2" />
      </>)}
      {step === 4 && <>
        <motion.circle cx="36" cy="28" r="22" fill="#D4AF37" animate={{ scale: [1, 1.06, 1], opacity: [.85, 1, .85] }} transition={{ duration: 1.8, repeat: Infinity }} />
        <circle cx="36" cy="28" r="17" fill="#FFFDF9" />
        <motion.path d="m27 28 6 6 12-13" pathLength={1} strokeDasharray="1" stroke="#7A1315" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ strokeDashoffset: 1 }} animate={{ strokeDashoffset: 0 }} transition={{ duration: .6 }} />
        <motion.path d="m12 12 1.5 3.5L17 17l-3.5 1.5L12 22l-1.5-3.5L7 17l3.5-1.5L12 12Zm48 20 1.5 3.5L65 37l-3.5 1.5L60 42l-1.5-3.5L55 37l3.5-1.5L60 32Z" fill="#D4AF37" animate={{ opacity: [.35, 1, .35], rotate: [0, 30, 0] }} transition={{ duration: 2, repeat: Infinity }} />
      </>}
    </motion.svg>
  );
}
