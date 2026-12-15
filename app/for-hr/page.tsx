import type { Metadata } from "next";
import StartPage, { type StartContent } from "@/components/landing/StartPage";

export const metadata: Metadata = {
  title: "Your weakest managers are quietly costing you your best people",
  description:
    "A free 6-minute leadership diagnostic for HR and L&D leaders. See where your organization needs the most help, and get the Level Up workbook right away.",
  // Smoke test page: kept out of search results while it runs.
  robots: { index: false, follow: false },
};

const content: StartContent = {
  source: "hr",
  pill: "Free leadership diagnostic for HR and L&D",
  headline: (
    <>
      Your weakest managers are quietly costing you your best people.{" "}
      <span className="font-serif font-medium italic text-teal-700">Find out where to start.</span>
    </>
  ),
  sub: "Most managers were promoted for being excellent at their previous role, but they don't always have the leadership skills yet. This free diagnostic will show you where your organization needs the most help, and where to start.",
  gets: [
    {
      title: "The Level Up workbook",
      line: "Getting Ready to Level Up: six months of practice for your next leaders, built on five skills they need before they're promoted.",
    },
    {
      title: "Where to start",
      line: "A short diagnosis of the biggest gap in your organization, with first steps to close it.",
    },
  ],
};

export default function ForHrPage() {
  return <StartPage c={content} />;
}
