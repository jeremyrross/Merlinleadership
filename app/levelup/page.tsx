import type { Metadata } from "next";
import StartPage, { Highlight, type StartContent } from "@/components/landing/StartPage";

export const metadata: Metadata = {
  title: "When leaders aren't ready, you pay for it",
  description:
    "A free 6-minute leadership diagnostic for HR and L&D leaders, founders and owners. See how ready your leaders are and where to start. Finish it and get the free Level Up workbook.",
  // Smoke test page: kept out of search results while it runs.
  robots: { index: false, follow: false },
};

const content: StartContent = {
  source: "hr",
  pill: "Free leadership diagnostic",
  headline: (
    <>
      When leaders aren&apos;t ready,{" "}
      <span className="font-serif font-medium italic text-teal-700">you pay for it.</span>
    </>
  ),
  sub: "A free 6-minute diagnostic for HR and L&D leaders, founders and owners. See how ready your leaders are, and where to start.",
  workbook: (
    <>
      Finish it and we&apos;ll send you a <Highlight>free workbook</Highlight>, so your leaders and future leaders
      are ready before they&apos;re promoted.
    </>
  ),
  gets: [
    {
      title: "The Level Up workbook",
      line: "Getting Ready to Level Up: practise the five skills your future leaders need before they're promoted, one small rep at a time.",
    },
    {
      title: "Where to start",
      line: "A short diagnosis of the biggest gap in your organization, with first steps to close it.",
    },
  ],
};

export default function LevelUpPage() {
  return <StartPage c={content} />;
}
