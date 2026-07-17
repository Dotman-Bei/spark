import { Hero } from "@/components/Hero";
import { Problem } from "@/components/Problem";
import { HowItWorks } from "@/components/HowItWorks";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { Eyebrow, GlowWord } from "@/components/ui";
import Link from "next/link";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Problem />
      <HowItWorks />

      {/* closing CTA */}
      <section className="section">
        <Reveal>
          <div className="panel relative overflow-hidden px-8 py-20 text-center sm:px-16 sm:py-28">
            <div className="pointer-events-none absolute inset-0 bg-purple-radial" />
            <div className="relative mx-auto max-w-2xl">
              <Eyebrow>Try it in a minute</Eyebrow>
              <h2 className="display-tight text-4xl font-extrabold sm:text-6xl">
                Your next transfer
                <br />
                deserves a{" "}
                <GlowWord color="#F5B056">second chance</GlowWord>.
              </h2>
              <p className="mx-auto mt-6 max-w-md text-lg text-muted">
                Connect a Monad wallet, send yourself a test transfer, and watch
                the lasso work.
              </p>
              <Link href="/app" className="btn-primary mt-10 inline-flex">
                Launch Lasso →
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <Footer />
    </main>
  );
}
