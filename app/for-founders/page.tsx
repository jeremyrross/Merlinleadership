import type { Metadata } from "next";
import LandingPage, { type LandingContent } from "@/components/landing/LandingPage";

export const metadata: Metadata = {
  title: "Growing fast is costing you time, momentum and great people",
  description:
    "A free 6-minute leadership check for founders of growing teams. See where your leaders need the most help, and get a plan to get your time back.",
  // Smoke test page: kept out of search results while it runs.
  robots: { index: false, follow: false },
};

const content: LandingContent = {
  source: "founders",
  eyebrow: "For founders of growing teams",
  headline: (
    <>
      Growing fast is costing you time, momentum and great people.{" "}
      <span className="font-serif font-medium italic text-teal-300">
        Level up every leader on your team, and get it back.
      </span>
    </>
  ),
  sub: "Your first managers were probably your best people. They were great at the work, and nobody had time to show them how to lead. So decisions still run through you. Take a free 6-minute check to see where your leaders need help, and get a plan for what to do first.",
  button: "Start my free check",
  costsTitle: "As your team grows, the way you've always run it stops working.",
  costsIntro:
    "When your leaders aren't ready for a bigger team, you pay for it in four places.",
  costs: [
    {
      title: "Your time",
      body: "Questions, approvals and problems still land on your desk, because nobody else feels ready to make the call.",
    },
    {
      title: "Your momentum",
      body: "Work slows down while people wait on decisions, and priorities get lost between teams.",
    },
    {
      title: "Your great people",
      body: "Strong people leave when their manager can't help them grow. On a team of 50, every one of those losses hurts.",
    },
    {
      title: "Your customers",
      body: "When teams aren't led well, customers feel it first: slower answers, dropped handoffs and mixed messages.",
    },
  ],
  steps: [
    {
      title: "Take the check",
      body: "12 quick questions about how your leaders are promoted, supported and followed up with. About 6 minutes.",
    },
    {
      title: "See where it's slipping",
      body: "Get your score right away, plus the one area holding your leaders back the most.",
    },
    {
      title: "Get your plan",
      body: "Your full report by email with first steps, and Getting Ready to Level Up, a six-month workbook for your next leaders.",
    },
  ],
  beliefTitle: "Every leader on your team can level up.",
  belief: [
    "Your managers aren't the problem. Most are doing a job nobody trained them for. With clear expectations, real practice and follow-up, they grow into it.",
    "That's how you get your time back: not by finding who's falling short, but by helping everyone get better at leading, so the work stops running through you.",
  ],
  closingTitle: "Get your time back. Start with a free 6-minute check.",
  closingSub: "You'll see where your team needs help most, and the first step to take.",
};

export default function ForFoundersPage() {
  return <LandingPage c={content} />;
}
