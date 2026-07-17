import Link from "next/link";
import { LassoMark } from "./LassoMark";

export function Footer() {
  return (
    <footer className="relative border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-6 py-12 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <LassoMark className="h-6 w-6" />
          <span className="font-display font-extrabold">Lasso</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
            rope your tokens back
          </span>
        </div>
        <div className="flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
          <Link href="/app" className="transition hover:text-ink">
            App
          </Link>
          <a
            href="https://docs.monad.xyz"
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-ink"
          >
            Monad
          </a>
          <span>Spark 2026</span>
        </div>
      </div>
    </footer>
  );
}
