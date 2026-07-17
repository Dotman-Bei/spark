import { Reveal } from "./Reveal";
import { Eyebrow, Stroke } from "./ui";

export function Problem() {
  return (
    <section id="problem" className="section scroll-mt-20">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <Reveal>
          <Eyebrow>The cold sweat</Eyebrow>
          <p className="max-w-sm text-muted leading-relaxed">
            Everyone in crypto knows the feeling. You paste an address, hit send,
            and a half-second later realise it was the wrong one.
          </p>
          <p className="mt-5 max-w-sm text-muted leading-relaxed">
            No support line. No chargeback. Sending to the wrong address is one
            of the most common — and most expensive — ways people lose money
            onchain.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <h2 className="display-tight text-4xl font-extrabold sm:text-6xl">
            Onchain, that
            <br />
            half-second is{" "}
            <Stroke color="#F5B056" width="2px">
              final
            </Stroke>
            .
          </h2>
          <p className="mt-8 max-w-lg text-lg leading-relaxed text-muted">
            The tokens are gone the instant the block confirms. Blockchains have
            no undo — that&apos;s the whole point of them. Lasso is the one
            safeguard that doesn&apos;t break that promise: a window, chosen by
            you, where a mistake is still reversible.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
