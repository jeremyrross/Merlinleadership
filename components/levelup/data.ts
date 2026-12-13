// Content for the /levelup leadership stickiness check.
// Source: "Merlin free leadership diagnostic (draft)" Claude Doc, Dec 2026.

export type Choice = { value: string; label: string };

export const setupQuestions: {
  id: "role" | "level" | "size";
  prompt: string;
  choices: Choice[];
}[] = [
  {
    id: "role",
    prompt: "What's your role?",
    choices: [
      { value: "hr", label: "HR or People" },
      { value: "exec", label: "Owner or executive" },
      { value: "leader", label: "Leader of other leaders" },
      { value: "other", label: "Something else" },
    ],
  },
  {
    id: "level",
    prompt: "Which leaders are you thinking about?",
    choices: [
      { value: "frontline", label: "Frontline supervisors" },
      { value: "middle", label: "Middle managers" },
      { value: "senior", label: "Senior leaders" },
      { value: "all", label: "All of them" },
    ],
  },
  {
    id: "size",
    prompt: "How big is your organization?",
    choices: [
      { value: "lt100", label: "Under 100 people" },
      { value: "100-499", label: "100 to 499" },
      { value: "500-4999", label: "500 to 4,999" },
      { value: "5000+", label: "5,000 or more" },
    ],
  },
];

export type Leak = {
  id: number;
  name: string;
  short: string;
  steps: string[];
};

export const leaks: Leak[] = [
  {
    id: 1,
    name: "Promoted and left alone",
    short: "New leaders get the title, then figure it out on their own.",
    steps: [
      "Give every newly promoted leader a named person to meet with weekly for their first 90 days.",
      "Before any training, spend 20 minutes with each leader and their manager on where they're starting from.",
      "Start preparing people before the promotion, not after. The Getting Ready to Level Up workbook is built for this.",
    ],
  },
  {
    id: 2,
    name: "No practice or follow-up",
    short: "Training happens as an event, then fades within weeks.",
    steps: [
      "End every session with one small thing each leader will try on a real situation that week.",
      "Add a two-week check-in after each session: what did you try, what happened, what's next?",
      "Swap one long workshop for shorter sessions spread over a few months.",
    ],
  },
  {
    id: 3,
    name: "The boss doesn't reinforce it",
    short: "Leaders learn one thing, then their manager expects another.",
    steps: [
      "Send each leader's manager a one-page summary of what their person is working on.",
      "Ask managers to spend five minutes of every one-on-one on that one skill.",
      "Brief the managers first, so they lead the same way you're asking their people to.",
    ],
  },
  {
    id: 4,
    name: "Not built into how work runs",
    short: "What leaders learn lives in a binder, not in the routines.",
    steps: [
      "Pick one routine, like the weekly huddle, and build one new habit into its agenda.",
      "Write down what a good leader does here in six or seven plain lines.",
      "Use those same lines in your next promotion decision and performance review.",
    ],
  },
  {
    id: 5,
    name: "Nobody measures the change",
    short: "You know who attended. Nobody can say what changed.",
    steps: [
      "Before training, write down two behaviours you expect to see more of.",
      "At 45 and 90 days, ask each leader's team a few short questions about those behaviours.",
      "Report the change in behaviour, not the attendance, to whoever funds the program.",
    ],
  },
  {
    id: 6,
    name: "Results only, people left behind",
    short: "Leaders are judged on the numbers, not on how they lead.",
    steps: [
      "Add one people measure, like team turnover or engagement, to how you review every leader.",
      "For your next change, ask leaders to check in with their teams at 30, 60 and 90 days.",
      "Recognize a leader in public for how they led a team through something hard, not only for the result.",
    ],
  },
];

export const questions: { leak: number; text: string }[] = [
  { leak: 1, text: "When someone moves into a leadership role, we support them in their first 90 days, not months later." },
  { leak: 1, text: "Before we train a leader, we know where they're starting from, for example through a short assessment or a talk with their manager." },
  { leak: 2, text: "Our leadership training has leaders practise on their own real situations, not only learn the ideas." },
  { leak: 2, text: "Between and after sessions, there are reminders, practice tasks or check-ins that keep the new habits going." },
  { leak: 3, text: "Each leader's own manager knows what they're learning and coaches them on it." },
  { leak: 3, text: "A leader's growth here doesn't depend on which boss they happen to get." },
  { leak: 4, text: "What leaders learn shows up in our everyday routines, such as one-on-ones, team huddles and performance reviews." },
  { leak: 4, text: "We have a shared picture of what a good leader does here, and it's part of how we hire, promote and review leaders." },
  { leak: 5, text: "A month or two after training, you can see leaders using it on the job." },
  { leak: 5, text: "We measure what changed after leadership development, beyond who attended, for example behaviour, team feedback, turnover or survey scores." },
  { leak: 6, text: "We judge our leaders on how they lead people, not only on the numbers they hit." },
  { leak: 6, text: "When we roll out a change, our leaders bring their teams through it, and it's still in place three months later." },
];

export const scale: { label: string; score: number; key: string }[] = [
  { label: "Never true", score: 0, key: "1" },
  { label: "Rarely true", score: 1, key: "2" },
  { label: "Sometimes true", score: 2, key: "3" },
  { label: "Mostly true", score: 3, key: "4" },
  { label: "Always true", score: 4, key: "5" },
];
// "Not sure" scores low on purpose: if nobody can tell, nobody is checking.
export const NOT_SURE = { label: "Not sure", score: 1, key: "0" };

export const triedOptions: Choice[] = [
  { value: "none", label: "Nothing formal yet" },
  { value: "inhouse", label: "In-house training or e-learning" },
  { value: "workshops", label: "Outside workshops or courses" },
  { value: "coaching", label: "Coaching" },
  { value: "platform", label: "An online platform" },
  { value: "mentoring", label: "Mentoring" },
  { value: "other", label: "Something else" },
];

export const budgetOptions: Choice[] = [
  { value: "yes", label: "Yes, it's set aside" },
  { value: "possibly", label: "Possibly, if the case is strong" },
  { value: "no", label: "No budget right now" },
  { value: "notme", label: "Not my decision" },
];

export type Band = { name: string; meaning: string; next: string };

export function bandFor(score: number): Band {
  if (score < 40)
    return {
      name: "Mostly fading",
      meaning:
        "Most of your development is one-off. Leaders slip back to the old way within weeks, and results and culture pay for it.",
      next: "A free 30-minute call to pick one team for a 90-day pilot.",
    };
  if (score < 70)
    return {
      name: "Partly sticking",
      meaning:
        "Some of it holds, but it leaks at one or two clear points, usually the boss or the follow-up.",
      next: "A 90-day pilot on one team, aimed at your biggest leak and measured at 45 and 90 days.",
    };
  return {
    name: "Mostly sticking",
    meaning:
      "Development is built into how work runs here. Your next gain is proving it, and keeping it as people change roles.",
    next: "A 45 and 90 day scorecard to show the change, or a check on another level of leaders.",
  };
}

export const rewards = [
  {
    title: "Getting Ready to Level Up",
    line: "A six-month workbook you hand to your next leaders before they're promoted.",
  },
  {
    title: "Five skills, one at a time",
    line: "Communicating, listening, feedback, delegating and learning how to learn.",
  },
  {
    title: "Your biggest leak",
    line: "A page on where your development leaks most, with first steps to fix it.",
  },
];
