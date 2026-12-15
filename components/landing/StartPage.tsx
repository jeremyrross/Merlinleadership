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
  workbook?: string;
  gets: { title: string; line: string }[];
};

export default function StartPage({ c }: { c: StartContent }) {
  const href = `/levelup/start?from=${landingSources[c.source].id}`;
  return (
    <main className={`${s.stage} min-h-[calc(100vh-82px)]`}>
      <TrackView event="Landing page viewed" props={{ page: c.source }} />
      <div className={`mx-auto max-w-[760px] px-5 sm:px-8 py-12 sm:py-20 ${s.stagger}`}>
        <p className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-3 py-1 text-[12px] font-semibold uppercase tracking-[.12em] text-teal-700">
          <span className="h-1.5 w-1.5 rounded-full bg-orange-500" aria-hidden />
          {c.pill}
        </p>
        <h1 className="mt-5 text-[34px] sm:text-[50px] font-bold leading-[1.06] tracking-[-0.025em] text-neutral-900 text-balance">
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

        <div className="mt-10">
          <p className="text-[13px] font-semibold text-neutral-700">Free when you finish:</p>
          <div className={`mt-3 grid gap-3 ${c.gets.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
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
        </div>

        <div className="mt-10">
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
        <p className="mt-10 border-t border-neutral-200 pt-5 text-[13px] text-neutral-400">
          Made by Jeremy Ross of Merlin Leadership, after over twenty years in leadership roles.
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
