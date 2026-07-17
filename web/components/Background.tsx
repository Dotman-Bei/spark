export function Background() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* base wash */}
      <div className="absolute inset-0 bg-base" />

      {/* diagonal Monad light-streaks */}
      <div className="absolute -left-1/4 top-0 h-[140%] w-[60%] rotate-12 bg-gradient-to-b from-purple/25 via-purple/5 to-transparent blur-3xl" />
      <div className="absolute left-1/2 -top-1/3 h-[120%] w-[45%] -rotate-12 bg-gradient-to-b from-glow/20 via-transparent to-transparent blur-3xl" />

      {/* top glow */}
      <div className="absolute left-1/2 top-[-20%] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-purple/20 blur-[120px]" />

      {/* subtle warm lasso glow, low and off to the side */}
      <div className="absolute bottom-[-10%] right-[-5%] h-[420px] w-[420px] rounded-full bg-gold/10 blur-[120px]" />

      {/* vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.6)_100%)]" />
    </div>
  );
}
