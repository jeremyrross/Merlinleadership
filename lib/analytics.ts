"use client";

import type { PostHog } from "posthog-js";

// Funnel tracking for the smoke test, sent to PostHog (EU cloud).
// Only steps are sent: which page, which screen, which question number,
// the score and level. Never answers' text, names or email addresses.
//
// The key is PostHog's public project key, which is meant to sit in page code.
const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || "phc_AmZN7PQ9gQ3Q7vsKMqMnkLAQCcCxtDeWffaqCEfxiFsN";
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com";

// PostHog loads after the page, so it doesn't slow the first screen.
let client: Promise<PostHog | null> | null = null;

function load(): Promise<PostHog | null> {
  if (typeof window === "undefined" || !KEY) return Promise.resolve(null);
  if (!client) {
    client = import("posthog-js")
      .then(({ default: posthog }) => {
        posthog.init(KEY, {
          api_host: HOST,
          ui_host: "https://eu.posthog.com",
          // Only the named events below; no automatic click, form or page capture.
          autocapture: false,
          capture_pageview: false,
          capture_pageleave: false,
          disable_session_recording: true,
          disable_surveys: true,
          // Visitors stay anonymous; their steps are tied together by a random id
          // kept in this browser, which is what lets PostHog build the funnel.
          person_profiles: "identified_only",
          persistence: "localStorage+cookie",
        });
        return posthog;
      })
      .catch(() => null);
  }
  return client;
}

export type FunnelEvent =
  | "Landing page viewed"
  | "Landing sign-up submitted"
  | "Diagnostic opened"
  | "Diagnostic started"
  | "Diagnostic step viewed"
  | "Question answered"
  | "Questions finished"
  | "Score shown"
  | "Email submitted";

export function track(event: FunnelEvent, props: Record<string, string | number | boolean | null> = {}) {
  if (typeof window === "undefined") return;
  const path = window.location.pathname;
  load()
    .then((ph) => ph?.capture(event, { ...props, path }))
    .catch(() => {
      /* tracking must never break the page */
    });
}
