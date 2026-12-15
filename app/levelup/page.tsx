import type { Metadata } from "next";
import Diagnostic from "@/components/levelup/Diagnostic";

export const metadata: Metadata = {
  title: "How much of your leadership development sticks?",
  description:
    "A free six-minute leadership diagnostic for HR and L&D leaders, founders and owners. Get your Leadership Readiness Score, find your biggest gap, and unlock the Level Up workbook.",
  // Kept out of search results until it is published on the main site.
  robots: { index: false, follow: false },
};

export default function LevelUpPage() {
  return <Diagnostic />;
}
