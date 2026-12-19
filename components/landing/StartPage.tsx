import type { ReactNode } from "react";
import Link from "next/link";
import s from "@/components/levelup/levelup.module.css";
import { landingSources, type LandingSource } from "@/lib/smoke-test";
import TrackView from "@/components/analytics/TrackView";

// A single, calm screen in the same style as the /levelup diagnostic's opening.
// No form: people start the diagnostic straight away and only give an email
// at the end.
export type StartContent = {
  source: LandingSource;
  pill: string;
  headline: ReactNode;
  sub: string;
  workbook?: ReactNode;
  gets: { title: string; line: string }[];
};

export default function StartPage({ c }: { c: StartContent }) {
  const href = `/levelup/start?from=${landingSources[c.source].id}`;
  return (
    <main className={`${s.stage} min-h-[calc(100vh-82px)]`}>
      <TrackView event="Landing page viewed" props={{ page: c.source }} />
      {/* Same width as the site header. On wide screens the pitch sits on the left and
          the rewards and button on the right, so the page fills the screen. Below 1024px
          it stacks into one column as before. */}
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8 md:px-12 py-12 sm:py-20">
        <div className={`grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-16 ${s.stagger}`}>
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-3 py-1 text-[12px] font-semibold uppercase tracking-[.12em] text-teal-700">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500" aria-hidden />
              {c.pill}
            </p>
            <h1 className="mt-5 text-[34px] sm:text-[50px] lg:text-[56px] font-bold leading-[1.06] tracking-[-0.025em] text-neutral-900 text-balance">
              {c.headline}
            </h1>
            <p className="mt-5 max-w-[580px] text-lg leading-relaxed text-neutral-600">{c.sub}</p>
            {c.workbook && (
              <p className="mt-4 max-w-[580px] rounded-lg border border-teal-200 bg-teal-50/80 px-4 py-3 text-[15px] leading-relaxed text-teal-900">
                {c.workbook}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-500">
              <span>⏱ About 6 minutes</span>
              <span>12 questions</span>
              <span>Free</span>
            </div>
          </div>

          <div className="lg:rounded-xl lg:border lg:border-neutral-200/80 lg:bg-white/60 lg:p-7 lg:shadow-sm">
            <p className="text-[13px] font-semibold text-neutral-700">Free when you finish:</p>
            <div className={`mt-3 grid gap-3 ${c.gets.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"} lg:grid-cols-1`}>
              {c.gets.map((g) => (
                <div key={g.title} className="rounded-lg border border-neutral-200 bg-white/90 p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[15px] font-semibold leading-snug text-neutral-900">{g.title}</p>
                    <LockIcon />
                  </div>
                  <p className="mt-2 text-[13px] leading-snug text-neutral-500">{g.line}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 lg:mt-7">
              <Link
                href={href}
                className="group inline-flex items-center gap-2 rounded-md bg-orange-500 px-7 py-3.5 text-base font-semibold text-white shadow-md transition-all duration-base hover:bg-orange-600 hover:shadow-lg active:scale-[.98]"
              >
                Start the diagnostic
                <span className="transition-transform duration-base group-hover:translate-x-0.5" aria-hidden>
                  →
                </span>
              </Link>
            </div>
            <p className="mt-5 text-[13px] text-neutral-500">
              No sign-up to start. Add your email at the end, and we&apos;ll send you your diagnosis and the workbook.
            </p>
          </div>
        </div>
        <p className="mt-12 border-t border-neutral-200 pt-5 text-[13px] text-neutral-400">
          © 2026 Merlin Leadership. All rights reserved.
        </p>
      </div>
    </main>
  );
}

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" stroke="#a3a3a1" strokeWidth="1.8" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" stroke="#a3a3a1" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

// Hand-drawn teal highlighter, the same mark the Level Up workbook PDF uses:
// brand teal at about 30 to 40% as a soft gradient, uneven rounded ends, a slight tilt.
export function Highlight({ children }: { children: ReactNode }) {
  return (
    <span
      className="inline-block whitespace-nowrap font-semibold"
      style={{
        transform: "rotate(-1.5deg)",
        lineHeight: 1.15,
        background:
          "linear-gradient(97deg, rgba(0,151,178,0.10) 0%, rgba(0,151,178,0.38) 7%, rgba(0,151,178,0.30) 55%, rgba(0,151,178,0.42) 93%, rgba(0,151,178,0.14) 100%)",
        borderRadius: "0.9em 0.2em 1em 0.25em / 0.5em 0.9em 0.35em 0.7em",
        padding: "0.04em 0.36em 0.08em 0.3em",
        margin: "0 -0.12em",
      }}
    >
      {children}
    </span>
  );
}
