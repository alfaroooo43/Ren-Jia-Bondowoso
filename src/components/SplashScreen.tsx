"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function SplashScreen({ onSkip }: { onSkip: () => void }) {
  const [brandVisible, setBrandVisible] = useState(false);
  const [motionReady, setMotionReady] = useState(false);

  useEffect(() => setMotionReady(true), []);
  useEffect(() => {
    const timer = window.setTimeout(() => setBrandVisible(true), 1000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <motion.div
      key="splash"
      exit={{ opacity: 0 }}
      transition={{ duration: .3 }}
      data-motion-ready={motionReady}
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-maroon px-8 text-center text-white"
      style={{ background: "radial-gradient(circle, rgba(212,175,55,0.14) 0%, rgba(122,19,21,1) 68%)" }}
    >
      <button onClick={onSkip} className="absolute right-5 top-[max(1.25rem,env(safe-area-inset-top))] rounded-full border border-gold/45 px-3 py-2 text-xs font-semibold text-[#f4df9b] transition hover:bg-gold/10">
        Lewati &gt;
      </button>
      <div className="relative h-[260px] w-[270px]">
        <motion.div
          initial={{ y: "-110vh", opacity: 0, scale: .9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ duration: .65, ease: [.34, 1.56, .64, 1] }}
          className="splash-fall-fallback absolute left-[7px] top-[15px] h-[235px] w-[256px]"
        >
          <div className="relative h-full w-full">
            <Image
              src="/images/splash-steamer.png"
              fill
              sizes="256px"
              alt="Wadah Kukusan Bambu Marun"
              priority
              className="object-contain"
            />
          </div>
        </motion.div>
        <motion.div
          initial={{ y: "-110vh", opacity: 0, scale: .85 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ duration: .65, delay: .35, ease: [.34, 1.56, .64, 1] }}
          onAnimationComplete={() => setBrandVisible(true)}
          className="splash-fall-fallback splash-fall-fallback-delayed absolute left-[56px] top-[8px] z-10 h-[160px] w-[153px]"
        >
          <div className="relative h-full w-full">
            <Image
              src="/images/splash-rj-emblem.png"
              fill
              sizes="153px"
              alt="Logo RJ emas dengan satu Xiaolongbao"
              priority
              className="object-contain"
            />
          </div>
        </motion.div>
        {[0, 1, 2].map((index) => (
          <motion.span
            key={index}
            aria-hidden="true"
            className={`absolute top-[20px] h-8 w-4 rounded-full border-l-2 border-gold/60 ${index === 0 ? "left-[94px]" : index === 1 ? "left-[127px]" : "left-[160px]"}`}
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: [0, .6, 0], y: [0, -16, -30] }}
            transition={{ duration: 1.8, delay: 1 + index * .25, repeat: Infinity, ease: "easeOut" }}
          />
        ))}
      </div>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={brandVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={{ duration: .45, ease: "easeOut" }}
      >
        <h1 className="mt-4 font-serif text-3xl font-bold text-gold">Ren Jia Order</h1>
        <p className="mt-2 text-xs tracking-wide text-[#FAF7F2]">Fresh from the Steamer • Bondowoso</p>
      </motion.div>
    </motion.div>
  );
}
