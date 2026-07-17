"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { HeroVisual } from "./HeroVisual";
import { GlowWord, Stroke } from "./ui";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.21, 0.5, 0.28, 1] as const },
  },
};

export function Hero() {
  return (
    <section className="relative mx-auto max-w-6xl px-6 pt-20 pb-24 sm:pt-28">
      <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.p
            variants={item}
            className="eyebrow flex items-center gap-2.5"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            Safe send · Monad
          </motion.p>

          <motion.h1
            variants={item}
            className="display-tight mt-7 text-[3.4rem] font-extrabold sm:text-[5.2rem]"
          >
            Rope it{" "}
            <GlowWord>back</GlowWord>
            <br />
            before it&apos;s{" "}
            <Stroke>gone</Stroke>.
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-8 max-w-md text-lg leading-relaxed text-muted"
          >
            One wrong address and it&apos;s gone for good — every crypto user
            knows that cold sweat. Lasso gives every transfer a{" "}
            <span className="text-ink">safety window</span>. Send on Monad, and
            if you got it wrong, pull it back before it&apos;s ever claimed.
          </motion.p>

          <motion.div variants={item} className="mt-10 flex flex-wrap gap-3">
            <Link href="/app" className="btn-primary">
              Launch app →
            </Link>
            <Link href="#how" className="btn-ghost">
              How it works
            </Link>
          </motion.div>

          <motion.div
            variants={item}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.16em] text-faint"
          >
            <span className="flex items-center gap-2">
              <Dot /> Non-custodial
            </span>
            <span className="flex items-center gap-2">
              <Dot /> Built on Monad
            </span>
            <span className="flex items-center gap-2">
              <Dot /> Open source
            </span>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.25, ease: "easeOut" }}
          className="animate-float"
        >
          <HeroVisual />
        </motion.div>
      </div>
    </section>
  );
}

function Dot() {
  return <span className="h-1 w-1 rounded-full bg-purple" />;
}
