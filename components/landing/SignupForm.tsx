"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTurnstile } from "@/lib/useTurnstile";
import { landingSources, SIGNUP_KEY, SOURCE_KEY, type LandingSource } from "@/lib/smoke-test";
import { track } from "@/lib/analytics";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Props = {
  source: LandingSource;
  button: string;
  tone?: "light" | "dark";
};

export default function SignupForm({ source, button, tone = "light" }: Props) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [notSaved, setNotSaved] = useState(false);
  const { containerRef, getToken } = useTurnstile();

  const dark = tone === "dark";
  const nameOk = name.trim().length > 0;
  const emailOk = EMAIL.test(email.trim());
  const checkUrl = `/levelup/start?from=${landingSources[source].id}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!nameOk || !emailOk || sending) return;
    setSending(true);
    setError("");
    try {
      const token = await getToken();
      const params = new URLSearchParams(window.location.search);
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: source,
          name: name.trim(),
          email: email.trim(),
          utmSource: params.get("utm_source") ?? "",
          utmCampaign: params.get("utm_campaign") ?? "",
          referrer: document.referrer.slice(0, 300),
          token,
        }),
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const data = await res.json().catch(() => ({}));
      setNotSaved(data?.saved === false);
      track("Landing sign-up submitted", { page: source });
      try {
        // Lets the check fill in their name and email, and know where they came from.
        window.localStorage.setItem(SOURCE_KEY, source);
        window.localStorage.setItem(SIGNUP_KEY, JSON.stringify({ name: name.trim(), email: email.trim() }));
      } catch {
        /* ignore */
      }
      setDone(true);
      router.prefetch(checkUrl);
    } catch {
      setError("Something went wrong. Please try again in a moment.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div
        className={`rounded-lg border p-5 sm:p-6 ${
          dark ? "border-white/15 bg-white/[.06]" : "border-teal-200 bg-teal-50"
        }`}
        role="status"
      >
        <p className={`text-lg font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>
          Thanks, {name.trim()}. You&apos;re in.
        </p>
        <p className={`mt-1.5 text-[15px] ${dark ? "text-neutral-300" : "text-neutral-700"}`}>
          Your check is ready. It takes about 6 minutes, and you&apos;ll see your score at the end.
        </p>
        {notSaved && (
          <p className={`mt-2 text-[12px] ${dark ? "text-orange-200" : "text-orange-800"}`}>
            Preview only: sign-ups aren&apos;t being saved yet.
          </p>
        )}
        <a
          href={checkUrl}
          className="group mt-4 inline-flex items-center gap-2 rounded-md bg-orange-500 px-6 py-3 text-base font-semibold text-white shadow-md transition-all duration-base hover:bg-orange-600 hover:shadow-lg active:scale-[.98]"
        >
          Start the check
          <span className="transition-transform duration-base group-hover:translate-x-0.5" aria-hidden>
            →
          </span>
        </a>
      </div>
    );
  }

  const fieldClass = (bad: boolean) =>
    `w-full rounded-md border px-3.5 py-3 text-[15px] outline-none transition-[border-color,box-shadow] duration-fast ${
      dark
        ? `bg-white/[.07] text-white placeholder:text-neutral-500 ${
            bad ? "border-[#ff8a8a]" : "border-white/20 focus:border-teal-300"
          }`
        : `bg-white text-neutral-900 placeholder:text-neutral-400 ${
            bad ? "border-[#d64545]" : "border-neutral-300 focus:border-teal-500 focus:shadow-focus"
          }`
    }`;
  const labelClass = `text-[13px] font-semibold ${dark ? "text-neutral-200" : "text-neutral-800"}`;
  const errClass = `text-xs ${dark ? "text-[#ff9b9b]" : "text-[#d64545]"}`;

  return (
    <form onSubmit={submit} noValidate className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr]">
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>First name</span>
          <input
            type="text"
            autoComplete="given-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={fieldClass(touched && !nameOk)}
          />
          {touched && !nameOk && <span className={errClass}>Add your first name</span>}
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Work email</span>
          <input
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClass(touched && !emailOk)}
          />
          {touched && !emailOk && <span className={errClass}>Add a valid email</span>}
        </label>
      </div>

      <div ref={containerRef} />

      <button
        type="submit"
        disabled={sending}
        className="group mt-1 inline-flex items-center justify-center gap-2 rounded-md bg-orange-500 px-6 py-3.5 text-base font-semibold text-white shadow-md transition-all duration-base hover:bg-orange-600 hover:shadow-lg active:scale-[.98] disabled:cursor-wait disabled:opacity-70 sm:justify-self-start"
      >
        {sending ? (
          "One moment…"
        ) : (
          <>
            {button}
            <span className="transition-transform duration-base group-hover:translate-x-0.5" aria-hidden>
              →
            </span>
          </>
        )}
      </button>

      <p className={`text-[12px] leading-relaxed ${dark ? "text-neutral-400" : "text-neutral-500"}`}>
        Free. We only use your email to send your results and plan. See our{" "}
        <a href="/privacy" className={`underline underline-offset-2 ${dark ? "hover:text-white" : "hover:text-neutral-800"}`}>
          privacy policy
        </a>
        .
      </p>

      {error && <p className={errClass}>{error}</p>}
    </form>
  );
}
