"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConnectButton } from "./ConnectButton";
import { LassoMark } from "./LassoMark";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "How it works", href: "/#how" },
  { label: "The problem", href: "/#problem" },
];

export function Navbar() {
  const pathname = usePathname();
  const onApp = pathname?.startsWith("/app");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-base/85 backdrop-blur-xl">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* left — logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <LassoMark />
          <span className="font-display text-lg font-extrabold tracking-tight">
            Lasso
          </span>
        </Link>

        {/* center — nav links */}
        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 md:flex">
          {navLinks.map((l) => {
            const active = l.href === "/" ? !onApp : false;
            return (
              <Link
                key={l.label}
                href={l.href}
                className={
                  "text-sm font-medium transition-colors " +
                  (active ? "text-ink" : "text-muted hover:text-ink")
                }
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* right — CTA */}
        <div className="flex items-center">
          {onApp ? (
            <ConnectButton />
          ) : (
            <Link
              href="/app"
              className="inline-flex items-center justify-center gap-2 rounded-none border-2 border-dashed border-gold/60 bg-purple px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition-transform duration-200 ease-out will-change-transform hover:scale-95 hover:bg-glow active:scale-90"
            >
              Launch app →
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
