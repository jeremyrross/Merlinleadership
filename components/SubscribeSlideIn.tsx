"use client";

import { useCallback, useEffect, useState } from "react";

// A small Substack subscribe box that slides in from the bottom corner of a
// blog post once the reader is about a third of the way through the post.
// It stays out of the way: it hides again when the reader reaches the
// subscribe form at the end of the post, closes with one tap (or Escape),
// and stays hidden for three weeks after it's closed.

const STORAGE_KEY = "merlin-subscribe-box-closed";
const HIDE_FOR_MS = 21 * 24 * 60 * 60 * 1000; // three weeks

function closedRecently(): boolean {
  try {
    const at = Number(window.localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(at) && at > 0 && Date.now() - at < HIDE_FOR_MS;
  } catch {
    return false;
  }
}

export default function SubscribeSlideIn({
  bodyId,
  endId,
}: {
  /** The element holding the post's text; the box appears a third of the way through it. */
  bodyId: string;
  /** The subscribe form at the end of the post; the box steps aside while it's on screen. */
  endId: string;
}) {
  const [reached, setReached] = useState(false);
  const [endInView, setEndInView] = useState(false);
  const [closed, setClosed] = useState(true); // until we've checked this browser

  useEffect(() => {
    if (closedRecently()) return;
    setClosed(false);

    let frame = 0;
    const check = () => {
      frame = 0;
      const body = document.getElementById(bodyId);
      const end = document.getElementById(endId);
      const vh = window.innerHeight;
      if (body) {
        const r = body.getBoundingClientRect();
        // A third of the way into the text has scrolled up past the middle of the screen.
        if (r.top + r.height / 3 < vh * 0.5) setReached(true);
      }
      if (end) {
        const e = end.getBoundingClientRect();
        setEndInView(e.top < vh && e.bottom > 0);
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };

    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [bodyId, endId]);

  const close = useCallback(() => {
    setClosed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      /* private browsing: it just won't be remembered */
    }
  }, []);

  const open = reached && !closed && !endInView;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Nothing is loaded from Substack until the reader gets a third of the way in.
  if (!reached || closed) return null;

  return (
    <aside
      aria-label="Subscribe to Merlin Leadership"
      aria-hidden={!open}
      className={[
        "fixed z-40 inset-x-3 bottom-3 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[340px]",
        "transition-[transform,opacity] duration-slow ease-out motion-reduce:transition-none",
        open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0 pointer-events-none",
      ].join(" ")}
    >
      <div className="relative rounded-lg border border-neutral-200 bg-white shadow-lg px-4 pt-4 pb-3">
        <button
          type="button"
          tabIndex={open ? 0 : -1}
          onClick={close}
          aria-label="Close"
          className="absolute right-1.5 top-1.5 grid h-10 w-10 place-items-center rounded-full text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 focus:outline-none focus-visible:shadow-focus"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>

        <p className="pr-10 font-serif italic font-medium text-[17px] leading-snug text-neutral-800">
          Enjoying this? Get the next one by email.
        </p>

        <iframe
          src="https://merlinleadership.substack.com/embed"
          title="Subscribe to Merlin Leadership on Substack"
          height="150"
          className="mt-2 block w-full border-0 bg-white"
          scrolling="no"
          tabIndex={open ? 0 : -1}
        />
      </div>
    </aside>
  );
}
