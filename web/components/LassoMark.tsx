export function LassoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* the rope loop */}
      <ellipse
        cx="16"
        cy="12"
        rx="9"
        ry="7"
        stroke="url(#lassoGrad)"
        strokeWidth="2.2"
      />
      {/* the falling rope / knot */}
      <path
        d="M16 19 C16 24, 12 26, 12 30"
        stroke="url(#lassoGrad)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="19" r="1.8" fill="#F5B056" />
      <defs>
        <linearGradient id="lassoGrad" x1="7" y1="5" x2="25" y2="30">
          <stop stopColor="#FFCE8A" />
          <stop offset="1" stopColor="#836EF9" />
        </linearGradient>
      </defs>
    </svg>
  );
}
