import type { Metadata } from "next";
import LandingPage, { type LandingContent } from "@/components/landing/LandingPage";

export const metadata: Metadata = {
  title: "Your weakest managers are quietly costing you your best people",
  description:
    "A free 6-minute leadership check for HR and L&D leaders. See where your managers need the most help, and get a plan for what to do first.",
  // Smoke test page: kept out of search results while it runs.
  robots: { index: false, follow: false },
};

const content: LandingContent = {
  source: "hr",
  eyebrow: "For HR and L&D leaders",
  headline: (
    <>
      Your weakest managers are quietly costing you your best people.{" "}
      <span className="font-serif font-medium italic text-teal-300">Find out where, free.</span>
    </>
  ),
  sub: "Most managers were promoted because they were great at the work, not because anyone showed them how to lead. Take a free 6-minute check to see where your managers need the most help, and get a plan for what to do first.",
  button: "Start my free check",
  costsTitle: "It rarely shows up as one big problem. It shows up everywhere.",
  costsIntro:
    "When managers aren't ready for the job, the cost lands on HR in ways that are hard to trace back to the cause.",
  costs: [
    {
      title: "Your best people leave",
      body: "Strong performers have options. When their manager can't help them grow, they take them. Replacing them means hiring, training and months of lost output.",
    },
    {
      title: "Training that doesn't stick",
      body: "You've invested in leadership courses. A few weeks later most managers are back to old habits, and it's hard to show what changed.",
    },
    {
      title: "New managers learn by trial and error",
      body: "Your best people get promoted and then figure it out on their own. Their teams live with every mistake while they do.",
    },
  ],
  steps: [
    {
      title: "Take the check",
      body: "12 quick questions about how your managers are promoted, supported and followed up with. About 6 minutes.",
    },
    {
      title: "See where it's slipping",
      body: "Get your score right away, plus the one area holding your managers back the most.",
    },
    {
      title: "Get your plan",
      body: "Your full report by email with first steps, and Getting Ready to Level Up, a six-month workbook for your next leaders.",
    },
  ],
  beliefTitle: "This isn't about finding bad managers.",
  belief: [
    "Most managers who struggle were never shown how. With clear expectations, real practice and a boss who backs them up, almost everyone can level up.",
    "The check looks at the system around your managers, not at any one person. Nobody gets named or singled out, so it's easy to share the results with your leaders.",
  ],
  closingTitle: "Find out what it's costing you before your next resignation.",
  closingSub: "It's free, it takes about 6 minutes, and you'll leave with a clear first step.",
};

export default function ForHrPage() {
  return <LandingPage c={content} />;
}
