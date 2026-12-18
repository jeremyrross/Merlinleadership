"use client";

import { useEffect } from "react";
import { track, type FunnelEvent } from "@/lib/analytics";

// Sends one event when a page is shown. Used by server-rendered pages.
export default function TrackView({ event, props }: { event: FunnelEvent; props?: Record<string, string | number> }) {
  useEffect(() => {
    const from = new URLSearchParams(window.location.search);
    track(event, {
      ...props,
      utm_source: from.get("utm_source") ?? "",
      utm_campaign: from.get("utm_campaign") ?? "",
    });
    // Once per page view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
