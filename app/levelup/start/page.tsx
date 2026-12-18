import type { Metadata } from "next";
import Diagnostic from "@/components/levelup/Diagnostic";

export const metadata: Metadata = {
  title: "Level Up leadership diagnostic",
  description:
    "A free six-minute leadership diagnostic for HR and L&D leaders, founders and owners. Get your Leadership Readiness Score, find your biggest gap, and unlock the Level Up workbook.",
  // The diagnostic itself: people arrive here from the /levelup landing page.
  robots: { index: false, follow: false },
};

export default function LevelUpPage() {
  return <Diagnostic />;
}
