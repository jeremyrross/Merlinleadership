import Image from "next/image";
import type { ReactNode } from "react";
import SignupForm from "@/components/landing/SignupForm";
import type { LandingSource } from "@/lib/smoke-test";
import TrackView from "@/components/analytics/TrackView";
import portrait from "@/public/images/jeremy-ross.jpg";

export type LandingContent = {
  source: LandingSource;
  eyebrow: string;
  headline: ReactNode;
  sub: string;
  button: string;
  costsTitle: string;
  costsIntro: string;
  costs: { title: string; body: string }[];
  steps: { title: string; body: string }[];
  beliefTitle: string;
  belief: string[];
  closingTitle: string;
  closingSub: string;
};

const wrap = "mx-auto max-w-[1120px] px-5 sm:px-8 md:px-12";

function Eyebrow({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="w-[26px] h-px bg-orange-500 block" aria-hidden />
      <span className={`text-xs tracking-[0.2em] uppercase ${dark ? "text-orange-300" : "text-teal-700"}`}>
        {children}
      </span>
    </div>
  );
}

export default function LandingPage({ c }: { c: LandingContent }) {
  return (
    <main>
      <TrackView event="Landing page viewed" props={{ page: c.source }} />
      {/* 1. The hook and the first sign-up form */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background:
              "radial-gradient(900px 500px at 90% -10%, rgba(0,151,178,.28), transparent 60%), radial-gradient(700px 420px at -10% 110%, rgba(255,145,77,.16), transparent 60%)",
          }}
          aria-hidden
        />
        <div className={`${wrap} relative py-[clamp(52px,8vw,108px)] grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:items-center`}>
          <div>
            <Eyebrow dark>{c.eyebrow}</Eyebrow>
            <h1 className="font-sans font-bold text-[clamp(2.1rem,5vw,3.5rem)] leading-[1.06] tracking-[-0.02em] text-balance">
              {c.headline}
            </h1>
            <p className="mt-6 text-[clamp(1rem,1.5vw,1.15rem)] leading-relaxed text-neutral-300 max-w-[54ch]">
              {c.sub}
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-400">
              <span>Free</span>
              <span>About 6 minutes</span>
              <span>Your score right away</span>
            </div>
          </div>
          <div className="rounded-xl border border-white/12 bg-white/[.04] p-6 sm:p-7 shadow-lg backdrop-blur-sm">
            <p className="text-lg font-semibold">Start your free leadership check</p>
            <p className="mt-1 mb-5 text-sm text-neutral-400">Then get a plan for what to do first.</p>
            <SignupForm source={c.source} button={c.button} tone="dark" />
          </div>
        </div>
      </section>

      {/* 2. What it's costing them */}
      <section className={`${wrap} py-[clamp(56px,8vw,104px)]`}>
        <Eyebrow>What it&apos;s costing you</Eyebrow>
        <h2 className="font-serif italic font-medium text-[clamp(1.6rem,3.2vw,2.4rem)] leading-[1.18] max-w-[28ch] text-balance">
          {c.costsTitle}
        </h2>
        <p className="mt-5 text-lg text-neutral-600 max-w-[62ch]">{c.costsIntro}</p>
        <div className={`mt-12 grid gap-5 sm:grid-cols-2 ${c.costs.length === 3 ? "lg:grid-cols-3" : ""}`}>
          {c.costs.map((item) => (
            <div key={item.title} className="rounded-lg border border-neutral-200 bg-white p-7 shadow-sm">
              <div className="h-1 w-10 rounded-full bg-orange-500" aria-hidden />
              <h3 className="mt-5 text-xl font-bold">{item.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-neutral-600">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. How it works */}
      <section className="border-y border-neutral-200 bg-neutral-50">
        <div className={`${wrap} py-[clamp(56px,8vw,104px)]`}>
          <Eyebrow>How it works</Eyebrow>
          <h2 className="font-serif italic font-medium text-[clamp(1.6rem,3.2vw,2.4rem)] leading-[1.18] max-w-[28ch] text-balance">
            From a free check to a plan you can use.
          </h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {c.steps.map((step, i) => (
              <li key={step.title} className="rounded-lg border border-neutral-200 bg-white p-7 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-600 font-mono text-sm font-medium text-white">
                  0{i + 1}
                </div>
                <h3 className="mt-4 text-xl font-bold">{step.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-neutral-600">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Growth, not blame */}
      <section className={`${wrap} py-[clamp(56px,8vw,104px)] grid gap-10 md:grid-cols-[1fr_1.3fr] md:items-start`}>
        <div>
          <Eyebrow>What we believe</Eyebrow>
          <h2 className="font-serif italic font-medium text-[clamp(1.6rem,3.2vw,2.4rem)] leading-[1.18] text-balance">
            {c.beliefTitle}
          </h2>
        </div>
        <div className="space-y-5 text-lg leading-relaxed text-neutral-600">
          {c.belief.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      {/* 5. Who's behind it */}
      <section className="border-t border-neutral-200">
        <div className={`${wrap} py-[clamp(48px,7vw,88px)] grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-8 items-center`}>
          <div className="aspect-[4/5] w-[160px] sm:w-[200px] rounded-lg overflow-hidden bg-neutral-100">
            <Image src={portrait} alt="Jeremy Ross" className="w-full h-full object-cover" placeholder="blur" />
          </div>
          <div className="min-w-0">
            <div className="text-xs tracking-[0.2em] uppercase text-neutral-400 mb-3.5">Who&apos;s behind it</div>
            <p className="text-lg max-w-[58ch] text-balance">
              Merlin Leadership is led by <strong className="font-semibold">Jeremy Ross</strong>. He has spent
              over twenty years in leadership roles, and over a decade developing leaders and leadership teams,
              including inside respected global and Canadian brands.
            </p>
            <p className="text-lg max-w-[58ch] text-balance mt-4 text-neutral-600">
              He built this check because most leaders are promoted for being great at the work, then left to
              figure out the rest on their own.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Second chance to sign up */}
      <section id="start" className="bg-neutral-950 text-white">
        <div className={`${wrap} py-[clamp(56px,8vw,96px)] grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center`}>
          <div>
            <h2 className="font-serif italic font-medium text-[clamp(1.7rem,3.4vw,2.6rem)] leading-[1.15] text-balance">
              {c.closingTitle}
            </h2>
            <p className="mt-4 text-lg text-neutral-300 max-w-[48ch]">{c.closingSub}</p>
          </div>
          <SignupForm source={c.source} button={c.button} tone="dark" />
        </div>
      </section>
    </main>
  );
}
