"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import s from "./levelup.module.css";
import {
  bandFor,
  budgetOptions,
  leaks,
  questions,
  rewards,
  scale,
  setupQuestions,
  triedOptions,
} from "./data";

type Screen =
  | { kind: "intro" }
  | { kind: "pain" }
  | { kind: "setup"; index: number }
  | { kind: "question"; index: number }
  | { kind: "reflect" }
  | { kind: "unlock" }
  | { kind: "tried" }
  | { kind: "budget" }
  | { kind: "results" };

const SCREENS: Screen[] = [
  { kind: "intro" },
  { kind: "pain" },
  ...setupQuestions.map((_, index) => ({ kind: "setup" as const, index })),
  ...questions.map((_, index) => ({ kind: "question" as const, index })),
  { kind: "reflect" },
  { kind: "unlock" },
  { kind: "tried" },
  { kind: "budget" },
  { kind: "results" },
];

import { scoreResults, type Answer } from "./scoring";
import { useTurnstile } from "@/lib/useTurnstile";
import { isLandingSource, SIGNUP_KEY, SOURCE_KEY } from "@/lib/smoke-test";
import { track } from "@/lib/analytics";

type State = {
  step: number;
  pain: string;
  setup: Record<string, string>;
  answers: (Answer | null)[];
  reflection: string;
  tried: string[];
  budget: string;
};

const EMPTY: State = {
  step: 0,
  pain: "",
  setup: {},
  answers: questions.map(() => null),
  reflection: "",
  tried: [],
  budget: "",
};

const STORAGE_KEY = "merlin-levelup-v1";
const MIN_WORDS = 5;

const wordCount = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

export default function Diagnostic() {
  const [state, setState] = useState<State>(EMPTY);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [loaded, setLoaded] = useState(false);
  const [resumed, setResumed] = useState(false);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  // Arriving from a landing page (?from=...) skips the intro screen, since the
  // landing page already did that job.
  const firstStep = useRef(0);

  // Remember which landing page sent them here, so the finished diagnostic can be
  // compared by page. Only the two known pages are kept.
  useEffect(() => {
    try {
      const from = new URLSearchParams(window.location.search).get("from");
      if (from) firstStep.current = 1;
      if (isLandingSource(from)) window.localStorage.setItem(SOURCE_KEY, from);
      track("Diagnostic opened", { from: isLandingSource(from) ? from : from ? "other" : "direct" });
    } catch {
      /* ignore */
    }
  }, []);

  // Restore progress from this browser, if any.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as State;
        if (saved && Array.isArray(saved.answers) && saved.answers.length === questions.length) {
          setState(saved);
          if (saved.step > 0) setResumed(true);
        }
      }
    } catch {
      /* ignore */
    }
    setState((st) => (st.step < firstStep.current ? { ...st, step: firstStep.current } : st));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state, loaded]);

  const screen = SCREENS[state.step];

  // Funnel steps for PostHog: each screen shown, plus the milestones. Only the
  // step and question numbers go out, never what anyone wrote or picked.
  const lastTracked = useRef(-1);
  useEffect(() => {
    if (!loaded || lastTracked.current === state.step) return;
    lastTracked.current = state.step;
    const name = screenName(screen);
    track("Diagnostic step viewed", { step: state.step, screen: name });
    if (screen.kind === "pain") track("Diagnostic started");
    if (screen.kind === "reflect") track("Questions finished");
    if (screen.kind === "results") {
      const r = scoreResults(state.answers);
      track("Score shown", { score: r.score, level: r.band.name });
    }
  }, [loaded, state.step, screen, state.answers]);

  const go = useCallback((delta: number) => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    setDir(delta > 0 ? "fwd" : "back");
    setResumed(false);
    setState((st) => ({
      ...st,
      step: Math.min(Math.max(st.step + delta, firstStep.current), SCREENS.length - 1),
    }));
  }, []);

  const advanceSoon = useCallback(() => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advanceTimer.current = setTimeout(() => go(1), 380);
  }, [go]);

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [state.step]);

  const restart = () => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    setDir("back");
    setResumed(false);
    setState({ ...EMPTY, step: firstStep.current });
  };

  // Progress counts the parts people answer, intro and results excluded.
  const progress = useMemo(() => {
    const answerable = SCREENS.length - 2;
    return Math.min(Math.max((state.step - 1) / answerable, 0), 1);
  }, [state.step]);

  const pick = (value: Answer) => {
    if (screen.kind !== "question") return;
    const i = screen.index;
    track("Question answered", { question: i + 1 });
    setState((st) => {
      const answers = [...st.answers];
      answers[i] = value;
      return { ...st, answers };
    });
    advanceSoon();
  };

  const pickSetup = (id: string, value: string) => {
    setState((st) => ({ ...st, setup: { ...st.setup, [id]: value } }));
    advanceSoon();
  };

  const pickBudget = (value: string) => {
    setState((st) => ({ ...st, budget: value }));
    advanceSoon();
  };

  // Keyboard: number keys answer, Enter continues.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "TEXTAREA" || target.tagName === "INPUT");
      if (typing) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (screen.kind === "question") {
        if (/^[1-5]$/.test(e.key)) pick((Number(e.key) - 1) as Answer);
        else if (e.key === "0" || e.key.toLowerCase() === "n") pick(5);
      } else if (screen.kind === "setup") {
        const q = setupQuestions[screen.index];
        const n = Number(e.key);
        if (n >= 1 && n <= q.choices.length) pickSetup(q.id, q.choices[n - 1].value);
      } else if (screen.kind === "budget") {
        const n = Number(e.key);
        if (n >= 1 && n <= budgetOptions.length) pickBudget(budgetOptions[n - 1].value);
      } else if (e.key === "Enter" && (screen.kind === "intro" || screen.kind === "unlock")) {
        go(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const results = useMemo(() => scoreResults(state.answers), [state.answers]);

  const enterClass = dir === "fwd" ? s.enterForward : s.enterBack;
  const showChrome = screen.kind !== "intro" && screen.kind !== "results";

  return (
    <div ref={topRef} className={`${s.stage} scroll-mt-24 min-h-[calc(100vh-82px)]`}>
      {showChrome && (
        <div className="sticky top-[69px] sm:top-[83px] z-10">
          <div className="h-1 w-full bg-neutral-200/70">
            <div
              className="h-full bg-gradient-to-r from-teal-500 to-teal-400 transition-[width] duration-slow ease-out"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* The opening screen uses the site header's width. The question screens stay a
          little narrower so each question reads as one focused step. */}
      <div
        className={`mx-auto px-5 sm:px-8 py-10 sm:py-16 ${
          screen.kind === "intro" ? "max-w-[1120px] md:px-12" : "max-w-[880px]"
        }`}
      >
        {showChrome && (
          <div className="mb-8 flex items-center justify-between text-[13px] text-neutral-500">
            <button
              type="button"
              onClick={() => go(-1)}
              className="inline-flex items-center gap-1.5 rounded-sm px-2 py-1 -ml-2 font-medium hover:bg-white hover:text-neutral-900 transition-colors"
            >
              <span aria-hidden>←</span> Back
            </button>
            <SectionLabel screen={screen} />
          </div>
        )}

        {resumed && screen.kind !== "intro" && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-md border border-teal-100 bg-teal-50/70 px-4 py-2.5 text-sm text-teal-800">
            <span>Welcome back. You're right where you left off.</span>
            <button type="button" onClick={restart} className="font-semibold underline underline-offset-2">
              Start over
            </button>
          </div>
        )}

        <div key={state.step} className={enterClass}>
          {screen.kind === "intro" && <Intro onStart={() => go(1)} />}

          {screen.kind === "pain" && (
            <TextStep
              eyebrow="Before we start"
              title="What's the biggest leadership pain point in your organization right now?"
              hint="A sentence or two. No right answer, just what comes to mind first."
              value={state.pain}
              onChange={(pain) => setState((st) => ({ ...st, pain }))}
              onNext={() => go(1)}
            />
          )}

          {screen.kind === "setup" && (
            <ChoiceStep
              eyebrow={`Quick setup · ${screen.index + 1} of ${setupQuestions.length}`}
              title={setupQuestions[screen.index].prompt}
              choices={setupQuestions[screen.index].choices}
              selected={state.setup[setupQuestions[screen.index].id]}
              onPick={(v) => pickSetup(setupQuestions[screen.index].id, v)}
            />
          )}

          {screen.kind === "question" && (
            <QuestionStep
              index={screen.index}
              selected={state.answers[screen.index]}
              onPick={pick}
            />
          )}

          {screen.kind === "reflect" && (
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[.12em] text-teal-600">
                Looking back
              </p>
              <div className="mt-5 rounded-lg border border-neutral-200 bg-white/80 p-5 sm:p-6 shadow-sm">
                <p className="text-[13px] font-medium text-neutral-500">Here's what you said at the start:</p>
                <blockquote className="mt-2 font-serif text-lg sm:text-xl italic leading-relaxed text-neutral-800">
                  “{state.pain.trim() || "…"}”
                </blockquote>
              </div>
              <TextStep
                title="Now that you've worked through the questions, what do you see as your biggest leadership challenge?"
                sub="Even if it's the same, put it in your own words again. Did anything here point somewhere new?"
                hint="One or two sentences is plenty."
                value={state.reflection}
                onChange={(reflection) => setState((st) => ({ ...st, reflection }))}
                onNext={() => go(1)}
                compact
              />
            </div>
          )}

          {screen.kind === "unlock" && <Unlock onNext={() => go(1)} />}

          {screen.kind === "tried" && (
            <div>
              <Eyebrow>Two last questions · 1 of 2</Eyebrow>
              <Title>What have you already tried to develop your leaders?</Title>
              <p className="mt-2 text-neutral-500">Pick any that apply.</p>
              <div className={`mt-7 grid gap-2.5 sm:grid-cols-2 ${s.stagger}`}>
                {triedOptions.map((o) => {
                  const on = state.tried.includes(o.value);
                  return (
                    <button
                      key={o.value}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setState((st) => {
                          let tried = on ? st.tried.filter((t) => t !== o.value) : [...st.tried, o.value];
                          if (!on && o.value === "none") tried = ["none"];
                          else if (!on) tried = tried.filter((t) => t !== "none");
                          return { ...st, tried };
                        })
                      }
                      className={`flex items-center gap-3 rounded-md border px-4 py-3.5 text-left text-[15px] font-medium transition-all duration-base ${
                        on
                          ? "border-teal-500 bg-teal-50 text-teal-900 shadow-focus"
                          : "border-neutral-200 bg-white hover:border-neutral-300 hover:shadow-sm"
                      }`}
                    >
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border text-[12px] transition-colors ${
                          on ? "border-teal-500 bg-teal-500 text-white" : "border-neutral-300 bg-white"
                        }`}
                        aria-hidden
                      >
                        {on ? "✓" : ""}
                      </span>
                      {o.label}
                    </button>
                  );
                })}
              </div>
              <NextButton disabled={state.tried.length === 0} onClick={() => go(1)} />
            </div>
          )}

          {screen.kind === "budget" && (
            <ChoiceStep
              eyebrow="Two last questions · 2 of 2"
              title="Do you have budget for leadership development in the next 12 months?"
              choices={budgetOptions}
              selected={state.budget}
              onPick={pickBudget}
            />
          )}

          {screen.kind === "results" && (
            <Results
              results={results}
              answersData={{
                pain: state.pain,
                setup: state.setup,
                answers: state.answers,
                reflection: state.reflection,
                tried: state.tried,
                budget: state.budget,
              }}
              onRestart={restart}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */

function screenName(screen: Screen): string {
  if (screen.kind === "setup") return `setup-${setupQuestions[screen.index].id}`;
  if (screen.kind === "question") return `question-${screen.index + 1}`;
  return screen.kind;
}

function SectionLabel({ screen }: { screen: Screen }) {
  let text = "";
  if (screen.kind === "question") text = `Question ${screen.index + 1} of ${questions.length}`;
  else if (screen.kind === "setup") text = "About you";
  else if (screen.kind === "pain" || screen.kind === "reflect") text = "In your words";
  else if (screen.kind === "unlock") text = "Unlocked";
  else text = "Almost done";
  return <span className="font-mono text-[12px] tracking-wide">{text}</span>;
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[13px] font-semibold uppercase tracking-[.12em] text-teal-600">{children}</p>
  );
}

function Title({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-3 text-[26px] sm:text-[34px] font-bold leading-[1.18] tracking-[-0.015em] text-neutral-900 text-balance">
      {children}
    </h2>
  );
}

function NextButton({
  disabled,
  onClick,
  label = "Continue",
}: {
  disabled?: boolean;
  onClick: () => void;
  label?: string;
}) {
  return (
    <div className="mt-8 flex items-center gap-4">
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="group inline-flex items-center gap-2 rounded-md bg-teal-500 px-6 py-3 text-base font-semibold text-white shadow-md transition-all duration-base hover:bg-teal-600 hover:shadow-lg active:scale-[.98] disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:shadow-none"
      >
        {label}
        <span className="transition-transform duration-base group-hover:translate-x-0.5" aria-hidden>
          →
        </span>
      </button>
    </div>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className={`grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-16 ${s.stagger}`}>
      <div>
        <p className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-3 py-1 text-[12px] font-semibold uppercase tracking-[.12em] text-teal-700">
          <span className="h-1.5 w-1.5 rounded-full bg-orange-500" aria-hidden />
          Free leadership diagnostic
        </p>
        <h1 className="mt-5 text-[34px] sm:text-[52px] lg:text-[56px] font-bold leading-[1.05] tracking-[-0.025em] text-neutral-900 text-balance">
          How much of your leadership development{" "}
          <span className="font-serif font-medium italic text-teal-700">actually sticks?</span>
        </h1>
        <p className="mt-5 max-w-[560px] text-lg leading-relaxed text-neutral-600">
          Most leadership training fades within weeks. This diagnostic shows how much of yours holds,
          and your biggest gap.
        </p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-500">
          <span>⏱ About 6 minutes</span>
          <span>12 questions</span>
          <span>Your score right away</span>
        </div>
      </div>

      <div className="lg:rounded-xl lg:border lg:border-neutral-200/80 lg:bg-white/60 lg:p-7 lg:shadow-sm">
        <p className="text-[13px] font-semibold text-neutral-700">Finish the diagnostic to unlock:</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {rewards.map((r) => (
            <div
              key={r.title}
              className="relative rounded-lg border border-neutral-200 bg-white/90 p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[15px] font-semibold leading-snug text-neutral-900">{r.title}</p>
                <LockIcon />
              </div>
              <p className={`mt-2 text-[13px] leading-snug text-neutral-500 ${s.locked}`} aria-hidden>
                {r.line}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 lg:mt-7 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onStart}
            className="group inline-flex items-center gap-2 rounded-md bg-orange-500 px-7 py-3.5 text-base font-semibold text-white shadow-md transition-all duration-base hover:bg-orange-600 hover:shadow-lg active:scale-[.98]"
          >
            Start the diagnostic
            <span className="transition-transform duration-base group-hover:translate-x-0.5" aria-hidden>
              →
            </span>
          </button>
          <span className="text-[13px] text-neutral-400">
            Press <kbd className="rounded border border-neutral-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">Enter</kbd>
          </span>
        </div>
        <p className="mt-6 text-[13px] text-neutral-400">
          Built for HR and L&amp;D leaders, founders and owners, and leaders of leaders.
        </p>
      </div>
    </div>
  );
}

function TextStep({
  eyebrow,
  title,
  sub,
  hint,
  value,
  onChange,
  onNext,
  compact,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
  compact?: boolean;
}) {
  const words = wordCount(value);
  const ready = words >= MIN_WORDS;
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus({ preventScroll: true }), 350);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className={compact ? "mt-8" : ""}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      {compact ? (
        <h2 className="text-[22px] sm:text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-neutral-900 text-balance">
          {title}
        </h2>
      ) : (
        <Title>{title}</Title>
      )}
      {sub && <p className="mt-3 text-neutral-600">{sub}</p>}
      <div className="mt-6 rounded-lg border border-neutral-200 bg-white shadow-sm transition-shadow focus-within:border-teal-400 focus-within:shadow-focus">
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && ready) onNext();
          }}
          rows={4}
          maxLength={1000}
          placeholder="Type here…"
          className="block w-full resize-none rounded-lg bg-transparent px-5 py-4 font-serif text-lg leading-relaxed text-neutral-900 placeholder:text-neutral-300 focus:outline-none"
        />
        <div className="flex items-center justify-between border-t border-neutral-100 px-5 py-2.5 text-[12px]">
          <span className="text-neutral-400">{hint}</span>
          <span className={`font-mono transition-colors ${ready ? "text-teal-600" : "text-neutral-400"}`}>
            {ready ? "✓ Good" : `${Math.max(MIN_WORDS - words, 0)} more word${MIN_WORDS - words === 1 ? "" : "s"}`}
          </span>
        </div>
      </div>
      <NextButton disabled={!ready} onClick={onNext} />
    </div>
  );
}

function ChoiceStep({
  eyebrow,
  title,
  choices,
  selected,
  onPick,
}: {
  eyebrow: string;
  title: string;
  choices: { value: string; label: string }[];
  selected?: string;
  onPick: (v: string) => void;
}) {
  return (
    <div>
      <Eyebrow>{eyebrow}</Eyebrow>
      <Title>{title}</Title>
      <div className={`mt-8 grid gap-2.5 ${s.stagger}`} role="radiogroup" aria-label={title}>
        {choices.map((c, i) => {
          const on = selected === c.value;
          return (
            <button
              key={c.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onPick(c.value)}
              className={`group flex items-center gap-4 rounded-md border px-4 py-4 text-left text-[16px] font-medium transition-all duration-base ${
                on
                  ? `border-teal-500 bg-teal-50 text-teal-900 shadow-focus ${s.picked}`
                  : "border-neutral-200 bg-white hover:-translate-y-px hover:border-neutral-300 hover:shadow-md"
              }`}
            >
              <KeyHint n={String(i + 1)} on={on} />
              {c.label}
            </button>
          );
        })}
      </div>
      <p className="mt-5 hidden sm:block text-[12px] text-neutral-400">Tip: press a number key to choose.</p>
    </div>
  );
}

function QuestionStep({
  index,
  selected,
  onPick,
}: {
  index: number;
  selected: Answer | null;
  onPick: (a: Answer) => void;
}) {
  const q = questions[index];
  return (
    <div>
      <p className="text-[15px] sm:text-[16px] font-semibold text-teal-700">How true is this for us?</p>
      <h2 className="mt-3 font-serif text-[24px] sm:text-[32px] font-medium leading-[1.3] text-neutral-900 text-balance">
        {q.text}
      </h2>

      <div className={`mt-9 grid gap-2 sm:grid-cols-5 ${s.stagger}`} role="radiogroup" aria-label="How true is this?">
        {scale.map((opt, i) => {
          const on = selected === i;
          return (
            <button
              key={opt.label}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onPick(i as Answer)}
              className={`group relative flex sm:flex-col items-center sm:justify-center gap-3 sm:gap-2 rounded-md border px-4 py-3.5 sm:px-2 sm:py-5 text-left sm:text-center transition-all duration-base ${
                on
                  ? `border-teal-500 bg-teal-50 shadow-focus ${s.picked}`
                  : "border-neutral-200 bg-white hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-md"
              }`}
            >
              <Dots n={i} on={on} />
              <span className={`text-[14px] font-semibold leading-tight ${on ? "text-teal-900" : "text-neutral-800"}`}>
                {opt.label}
              </span>
              <span className="ml-auto sm:ml-0 font-mono text-[11px] text-neutral-400">{opt.key}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          role="radio"
          aria-checked={selected === 5}
          onClick={() => onPick(5)}
          className={`rounded-sm px-3 py-1.5 text-[14px] font-medium transition-colors ${
            selected === 5
              ? "bg-neutral-900 text-white"
              : "text-neutral-500 hover:bg-white hover:text-neutral-900"
          }`}
        >
          Not sure <span className="ml-1 font-mono text-[11px] opacity-60">0</span>
        </button>
        <p className="hidden sm:block text-[12px] text-neutral-400">Keys 1 to 5 answer · 0 for not sure</p>
      </div>
    </div>
  );
}

function Dots({ n, on }: { n: number; on: boolean }) {
  return (
    <span className="flex gap-[3px]" aria-hidden>
      {[0, 1, 2, 3].map((d) => (
        <span
          key={d}
          className={`h-1.5 w-1.5 rounded-full transition-colors ${
            d < n ? (on ? "bg-teal-500" : "bg-teal-300 group-hover:bg-teal-400") : "bg-neutral-200"
          }`}
        />
      ))}
    </span>
  );
}

function KeyHint({ n, on }: { n: string; on: boolean }) {
  return (
    <span
      className={`grid h-7 w-7 shrink-0 place-items-center rounded-[7px] border font-mono text-[12px] transition-colors ${
        on ? "border-teal-500 bg-teal-500 text-white" : "border-neutral-200 bg-neutral-50 text-neutral-500 group-hover:border-neutral-300"
      }`}
      aria-hidden
    >
      {n}
    </span>
  );
}

function LockIcon({ open }: { open?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" stroke={open ? "#0097b2" : "#a3a3a1"} strokeWidth="1.8" />
      <path
        d={open ? "M8 10.5V7.5a4 4 0 0 1 7.6-1.7" : "M8 10.5V7.5a4 4 0 0 1 8 0v3"}
        stroke={open ? "#0097b2" : "#a3a3a1"}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Unlock({ onNext }: { onNext: () => void }) {
  return (
    <div>
      <Eyebrow>Nice work</Eyebrow>
      <Title>You've unlocked your workbook.</Title>
      <p className="mt-3 max-w-[560px] text-neutral-600">
        Two quick questions, then your score. Leave your email and we'll send you both.
      </p>
      <div className="mt-8 grid gap-3">
        {rewards.map((r, i) => (
          <div
            key={r.title}
            className={`${s.unlock} ${s.shine} flex items-start gap-4 rounded-lg border border-teal-200 bg-white p-5 shadow-md`}
            style={{ animationDelay: `${150 + i * 220}ms` }}
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-teal-50">
              <LockIcon open />
            </span>
            <div>
              <p className="text-[16px] font-semibold text-neutral-900">{r.title}</p>
              <p className="mt-1 text-[14px] leading-snug text-neutral-600">{r.line}</p>
            </div>
          </div>
        ))}
      </div>
      <NextButton onClick={onNext} />
    </div>
  );
}

/* ------------------------------------------------------------------------ */

type AnswersData = {
  pain: string;
  setup: Record<string, string>;
  answers: (Answer | null)[];
  reflection: string;
  tried: string[];
  budget: string;
};

type ResultsData = {
  score: number;
  perLeak: { leak: (typeof leaks)[number]; value: number; max: number }[];
  biggest: { leak: (typeof leaks)[number]; value: number; max: number };
  notSure: number;
  band: ReturnType<typeof bandFor>;
};

function Results({
  results,
  answersData,
  onRestart,
}: {
  results: ResultsData;
  answersData: AnswersData;
  onRestart: () => void;
}) {
  const { score, band, biggest, perLeak, notSure } = results;
  const [shown, setShown] = useState(0);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDrawn(true), 120);
    let frame = 0;
    const start = performance.now();
    const duration = 1600;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(eased * score));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(frame);
    };
  }, [score]);

  const R = 70;
  const C = 2 * Math.PI * R;
  const tone = score <= 40 ? "#ff914d" : score <= 60 ? "#3aa9be" : "#027e96";

  return (
    <div>
      <div className={`grid items-center gap-8 sm:grid-cols-[auto,1fr] ${s.stagger}`}>
        <div className="relative mx-auto h-[180px] w-[180px]">
          <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" aria-hidden>
            <circle cx="90" cy="90" r={R} fill="none" stroke="#ededec" strokeWidth="14" />
            <circle
              cx="90"
              cy="90"
              r={R}
              fill="none"
              stroke={tone}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={drawn ? C * (1 - score / 100) : C}
              className={s.ring}
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="text-[52px] font-bold leading-none tracking-[-0.03em] text-neutral-900">{shown}</p>
              <p className="mt-1 text-[12px] font-medium text-neutral-500">out of 100</p>
            </div>
          </div>
        </div>
        <div>
          <Eyebrow>Your Leadership Readiness Score</Eyebrow>
          <h1 className="mt-2 text-[30px] sm:text-[40px] font-bold leading-[1.1] tracking-[-0.02em] text-neutral-900">
            {band.name}
          </h1>
          <p className="mt-3 text-[17px] leading-relaxed text-neutral-600">{band.meaning}</p>
        </div>
      </div>

      <div className="mt-10 border-t border-neutral-200 pt-8">
        <p className="font-serif text-[26px] sm:text-[34px] font-medium leading-[1.25] tracking-[-0.01em] text-neutral-900 text-balance">
          About <span className="text-orange-600">{100 - score}</span> of every $100, or every 100 hours, you put
          into developing leaders may not be turning into lasting change.
        </p>
        <p className="mt-3 text-[12px] text-neutral-400">Based on your responses.</p>
      </div>

      {notSure >= 3 && (
        <p className="mt-5 rounded-md border border-orange-200 bg-orange-50 px-4 py-3 text-[14px] text-orange-900">
          You answered “Not sure” {notSure} times. You may not have a clear view of whether your development
          sticks. A short baseline would show you.
        </p>
      )}

      <EmailStep band={band} answersData={answersData} />

      <section className="mt-10 rounded-xl border border-orange-200 bg-gradient-to-br from-orange-50 to-white p-6 sm:p-8 shadow-sm">
        <p className="text-[13px] font-semibold uppercase tracking-[.12em] text-orange-700">Your biggest gap</p>
        <h2 className="mt-2 text-[24px] sm:text-[30px] font-bold leading-tight text-neutral-900">
          {biggest.leak.name}
        </h2>
        <p className="mt-2 text-neutral-600">{biggest.leak.short}</p>
        <p className="mt-6 text-[14px] font-semibold text-neutral-800">Where to start this month</p>
        <ol className="mt-3 space-y-3">
          {biggest.leak.steps.map((step, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-neutral-700">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-orange-500 text-[12px] font-bold text-white">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10">
        <div className="flex items-baseline justify-between">
          <h3 className="text-[18px] font-bold text-neutral-900">All six gaps</h3>
          <span className="text-[12px] text-neutral-400">In your full report</span>
        </div>
        <div className="relative mt-4 rounded-lg border border-neutral-200 bg-white p-5">
          <div className={`space-y-3.5 ${s.locked}`} aria-hidden>
            {perLeak.map(({ leak, value, max }) => (
              <div key={leak.id}>
                <div className="flex justify-between text-[13px] text-neutral-600">
                  <span>{leak.name}</span>
                  <span className="font-mono">
                    {value}/{max}
                  </span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-neutral-100">
                  <div
                    className={`${s.bar} h-full rounded-full bg-teal-400`}
                    style={{ width: drawn ? `${(value / max) * 100}%` : "0%" }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="absolute inset-0 grid place-items-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-neutral-700 shadow-md">
              <LockIcon /> Sent with your full report
            </span>
          </div>
        </div>
      </section>

      <div className="mt-10 flex justify-center">
        <button type="button" onClick={onRestart} className="text-[13px] text-neutral-400 underline underline-offset-2 hover:text-neutral-700">
          Start the diagnostic again
        </button>
      </div>
    </div>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function EmailStep({ band, answersData }: { band: ReturnType<typeof bandFor>; answersData: AnswersData }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [org, setOrg] = useState("");
  const [notes, setNotes] = useState(false);
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const { containerRef, getToken } = useTurnstile();

  // Fill in what they already gave on a landing page.
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(SIGNUP_KEY) || "null");
      if (saved && typeof saved.name === "string") setName((n) => n || saved.name);
      if (saved && typeof saved.email === "string") setEmail((e) => e || saved.email);
    } catch {
      /* ignore */
    }
  }, []);

  const valid = name.trim().length > 0 && EMAIL.test(email.trim());

  if (done) {
    return (
      <section className={`mt-10 rounded-xl border border-teal-200 bg-teal-50 p-6 sm:p-8 ${s.unlock}`}>
        <p className="text-[13px] font-semibold uppercase tracking-[.12em] text-teal-700">You're all set</p>
        <h3 className="mt-2 text-[24px] font-bold text-neutral-900">Thanks, {name.trim()}.</h3>
        <p className="mt-2 text-neutral-700">
          Your full report is on its way to {email.trim()}. Your Level Up workbook follows in a separate email.
          If the report isn't there in a few minutes, check your spam folder.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-8 rounded-xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-lg">
      <p className="text-[13px] font-semibold uppercase tracking-[.12em] text-teal-600">Get your workbook</p>
      <h3 className="mt-2 text-[24px] sm:text-[28px] font-bold leading-tight text-neutral-900">
        Where should we send your workbook and full report?
      </h3>
      <p className="mt-2 text-neutral-600">
        You'll get the Level Up workbook, Getting Ready to Level Up, and your full report: your score, all six
        gaps and where to start.
      </p>

      <form
        className="mt-6 grid gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setTouched(true);
          if (!valid || sending) return;
          setSending(true);
          setError("");
          try {
            const token = await getToken();
            const res = await fetch("/api/levelup", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: name.trim(),
                email: email.trim(),
                org: org.trim(),
                wantsNotes: notes,
                source: (() => {
                  try {
                    return window.localStorage.getItem(SOURCE_KEY) ?? "";
                  } catch {
                    return "";
                  }
                })(),
                token,
                ...answersData,
              }),
            });
            if (!res.ok) throw new Error(`Request failed: ${res.status}`);
            track("Email submitted", { wants_notes: notes, level: band.name });
            setDone(true);
          } catch {
            setError("Something went wrong sending your report. Please try again in a moment.");
          } finally {
            setSending(false);
          }
        }}
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" value={name} onChange={setName} autoComplete="given-name" error={touched && !name.trim() ? "Add your first name" : ""} />
          <Field label="Work email" type="email" value={email} onChange={setEmail} autoComplete="email" error={touched && !EMAIL.test(email.trim()) ? "Add a valid email" : ""} />
        </div>
        <Field label="Organization" optional value={org} onChange={setOrg} autoComplete="organization" />

        <Check checked={notes} onChange={setNotes}>
          Send me Merlin's leadership notes by email.
        </Check>

        <div ref={containerRef} />
        <button
          type="submit"
          disabled={sending}
          className="mt-2 disabled:cursor-wait disabled:opacity-70 inline-flex items-center justify-center gap-2 rounded-md bg-orange-500 px-6 py-3.5 text-base font-semibold text-white shadow-md transition-all duration-base hover:bg-orange-600 hover:shadow-lg active:scale-[.98]"
        >
          {sending ? "Sending…" : <>Send my workbook and report <span aria-hidden>→</span></>}
        </button>
        <p className="text-[12px] leading-relaxed text-neutral-400">
          We'll only email you your report unless you tick the box above. Your written answers may be used, without
          your name, to improve Merlin.
        </p>
        {error && (
          <p role="alert" className="text-[13px] text-orange-700">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  optional,
  autoComplete,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  optional?: boolean;
  autoComplete?: string;
  error?: string;
}) {
  return (
    <label className="block">
      <span className="text-[13px] font-semibold text-neutral-700">
        {label} {optional && <span className="font-normal text-neutral-400">(optional)</span>}
      </span>
      <input
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-1.5 block w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] text-neutral-900 transition-shadow focus:outline-none focus:shadow-focus ${
          error ? "border-orange-500" : "border-neutral-300 focus:border-teal-400"
        }`}
      />
      {error && <span className="mt-1 block text-[12px] text-orange-700">{error}</span>}
    </label>
  );
}

function Check({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-[14px] text-neutral-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-teal-500"
      />
      <span>{children}</span>
    </label>
  );
}
