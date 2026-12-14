import type { Metadata } from "next";
import StartPage, { type StartContent } from "@/components/landing/StartPage";

export const metadata: Metadata = {
  title: "Your weakest managers are quietly costing you your best people",
  description:
    "A free 6-minute leadership check for HR and L&D leaders. See where your managers need the most help, and what to do first.",
  // Smoke test page: kept out of search results while it runs.
  robots: { index: false, follow: false },
};

const content: StartContent = {
  source: "hr",
  pill: "Free check for HR and L&D leaders",
  headline: (
    <>
      Your weakest managers are quietly costing you your best people.{" "}
      <span className="font-serif font-medium italic text-teal-700">Find out where, free.</span>
    </>
  ),
  sub: "Most managers were promoted for being great at the work, not for leading people. This short check shows where your managers need the most help, and what to do first.",
  gets: [
    {
      title: "Your score, right away",
      line: "How well your managers are set up to succeed, on one simple scale.",
    },
    {
      title: "Where to start",
      line: "The one area holding your managers back the most, with first steps.",
    },
    {
      title: "Getting Ready to Level Up",
      line: "A six-month workbook you hand to your next leaders before they're promoted.",
    },
  ],
};

export default function ForHrPage() {
  return <StartPage c={content} />;
}
