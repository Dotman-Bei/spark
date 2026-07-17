"use client";

import { useState, type ReactNode } from "react";

/** Mono uppercase eyebrow that opens a section. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow mb-6">{children}</p>;
}

/**
 * Outlined "stroke" word — the hollow, about-to-vanish treatment.
 * WebkitTextStroke MUST be inline (Tailwind can't apply it reliably).
 */
export function Stroke({
  children,
  color = "#FBFAF9",
  width = "1.5px",
}: {
  children: ReactNode;
  color?: string;
  width?: string;
}) {
  return (
    <span
      style={{
        WebkitTextStroke: `${width} ${color}`,
        color: "transparent",
      }}
    >
      {children}
    </span>
  );
}

/**
 * Glow-on-hover word — the emotional accent. Must be a React component with
 * useState; CSS text-shadow hover classes don't apply reliably in Tailwind.
 */
export function GlowWord({
  children,
  color = "#F5B056",
}: {
  children: ReactNode;
  color?: string;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <span
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        color,
        transition: "text-shadow 0.3s ease",
        textShadow: hovered
          ? `0 0 20px ${color}E6, 0 0 50px ${color}99, 0 0 100px ${color}4D`
          : `0 0 24px ${color}40`,
      }}
    >
      {children}
    </span>
  );
}
