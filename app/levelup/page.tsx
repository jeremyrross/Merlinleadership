import type { Metadata } from "next";
import Diagnostic from "@/components/levelup/Diagnostic";

export const metadata: Metadata = {
  title: "How much of your leadership development sticks?",
  description:
    "A free six-minute check for HR and People leaders. Get your stickiness score, find your biggest leak, and unlock the Getting Ready to Level Up workbook.",
  // Kept out of search results until it is published on the main site.
  robots: { index: false, follow: false },
};

export default function LevelUpPage() {
  return <Diagnostic />;
}
