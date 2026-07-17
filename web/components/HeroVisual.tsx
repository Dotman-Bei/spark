"use client";

import { motion } from "framer-motion";

/**
 * The product in one glance: a token drifts toward the wrong address, the
 * golden lasso loop catches it, and it snaps back home. No emojis — clean
 * typographic nodes, Monad purple + gold.
 */
export function HeroVisual() {
  return (
    <div className="panel relative aspect-[4/3] w-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-purple-radial" />

      {/* faint grid floor */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(185,169,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(185,169,255,0.5) 1px, transparent 1px)",
          backgroundSize: "38px 38px",
          maskImage:
            "radial-gradient(ellipse 70% 60% at 50% 50%, #000 30%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 50%, #000 30%, transparent 78%)",
        }}
      />

      {/* header label */}
      <div className="absolute left-6 top-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">
          Escrow · live
        </p>
      </div>
      <div className="absolute right-6 top-6 flex items-center gap-2">
        <motion.span
          className="h-1.5 w-1.5 rounded-full bg-gold"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
          Window open
        </span>
      </div>

      {/* endpoints */}
      <Node
        className="left-6"
        ring="ring-purple/50 bg-purple/15"
        dot="bg-glow"
        label="You"
        sub="0xA1c…9f2"
        subClass="text-lavender"
      />
      <Node
        className="right-6"
        ring="ring-red-500/40 bg-red-500/10"
        dot="bg-red-400"
        label="Wrong address"
        sub="0xBAD…dead"
        subClass="text-red-300/80"
      />

      {/* the track */}
      <div className="absolute left-1/2 top-1/2 h-px w-[52%] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-purple/50 via-white/10 to-red-500/50" />

      {/* the token */}
      <motion.div
        className="absolute top-1/2 left-[24%] -translate-y-1/2"
        animate={{ x: [0, 138, 138, 0], scale: [1, 1, 0.88, 1] }}
        transition={{
          duration: 4,
          times: [0, 0.42, 0.6, 0.85],
          repeat: Infinity,
          repeatDelay: 0.5,
          ease: "easeInOut",
        }}
      >
        <div className="flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-br from-glow to-purple px-3 text-white shadow-glow">
          <span className="font-display text-sm font-extrabold">0.5</span>
          <span className="font-mono text-[10px] tracking-wide">MON</span>
        </div>
      </motion.div>

      {/* the lasso loop that catches it */}
      <motion.div
        className="absolute top-1/2 left-[24%] h-16 w-16 -translate-y-1/2 rounded-full border-2 border-dashed border-gold"
        style={{ marginLeft: 118 }}
        animate={{ opacity: [0, 0, 1, 0, 0], scale: [0.4, 0.4, 1.15, 0.6, 0.4], rotate: [0, 0, 120, 40, 0] }}
        transition={{
          duration: 4,
          times: [0, 0.4, 0.52, 0.68, 1],
          repeat: Infinity,
          repeatDelay: 0.5,
          ease: "easeInOut",
        }}
      />

      {/* caption: caught */}
      <motion.div
        className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-gold/40 bg-gold/12 px-3.5 py-1.5"
        animate={{ opacity: [0, 0, 0, 1, 0], y: [6, 6, 6, 0, 6] }}
        transition={{
          duration: 4,
          times: [0, 0.7, 0.82, 0.9, 1],
          repeat: Infinity,
          repeatDelay: 0.5,
        }}
      >
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold-soft">
          Roped back
        </span>
      </motion.div>
    </div>
  );
}

function Node({
  className,
  ring,
  dot,
  label,
  sub,
  subClass,
}: {
  className: string;
  ring: string;
  dot: string;
  label: string;
  sub: string;
  subClass: string;
}) {
  return (
    <div className={`absolute top-1/2 -translate-y-1/2 text-center ${className}`}>
      <div
        className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${ring}`}
      >
        <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
      </div>
      <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
        {label}
      </div>
      <div className={`font-mono text-[11px] ${subClass}`}>{sub}</div>
    </div>
  );
}
