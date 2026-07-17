import { Reveal } from "./Reveal";
import { Eyebrow } from "./ui";

const steps = [
  {
    n: "01",
    title: "Send with a safety window",
    body: "Instead of firing tokens straight into the void, your transfer goes into the Lasso escrow with a cancel window you choose — a minute, an hour, a day.",
    accent: "purple",
  },
  {
    n: "02",
    title: "Spot the mistake, rope it back",
    body: "Wrong address? Changed your mind? While the window is open, one tap pulls every token straight back to your wallet. No begging strangers for a refund.",
    accent: "gold",
  },
  {
    n: "03",
    title: "Otherwise, they claim it",
    body: "If it was the right address all along, the recipient simply claims once the window closes. Non-custodial the whole way — Lasso never owns your funds.",
    accent: "purple",
  },
];

const properties: [string, string][] = [
  ["Non-custodial", "Funds sit in an escrow contract — never with us."],
  ["No new token", "Send MON or any ERC-20 you already hold."],
  ["Built for Monad", "Fast, cheap confirmations make undo feel instant."],
];

export function HowItWorks() {
  return (
    <section id="how" className="section scroll-mt-20">
      <Reveal>
        <div className="max-w-2xl">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="display-tight text-4xl font-extrabold sm:text-5xl">
            An undo button for
            <br />
            onchain transfers
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-muted">
            Sending onchain is final by design — that&apos;s the whole problem.
            Lasso adds one honest safeguard: a window where a mistake is still
            reversible.
          </p>
        </div>
      </Reveal>

      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {steps.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.1}>
            <div className="panel panel-hover flex h-full flex-col p-7">
              <div
                className={
                  "font-display text-5xl font-extrabold leading-none " +
                  (s.accent === "gold" ? "text-gradient-gold" : "text-glow")
                }
              >
                {s.n}
              </div>
              <h3 className="mt-6 text-xl font-bold text-ink">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{s.body}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.1}>
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line/60 sm:grid-cols-3">
          {properties.map(([t, d]) => (
            <div key={t} className="bg-base/60 p-7">
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-soft">
                {t}
              </div>
              <div className="mt-2 text-sm leading-relaxed text-muted">{d}</div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
