// Shared scoring for the /levelup check. Used by the page and by the API
// route, so the server never trusts a score sent from the browser.
import { NOT_SURE, bandFor, leaks, questions, scale } from "./data";

// 0-4 = the scale, 5 = "Not sure", null = unanswered.
export type Answer = 0 | 1 | 2 | 3 | 4 | 5;

export const scoreOf = (a: Answer | null) => (a === null ? 0 : a === 5 ? NOT_SURE.score : a);

export const answerLabel = (a: Answer | null) =>
  a === null ? "No answer" : a === 5 ? NOT_SURE.label : scale[a].label;

export function scoreResults(answers: (Answer | null)[]) {
  const total = answers.reduce<number>((sum, a) => sum + scoreOf(a), 0);
  const score = Math.round((total / (questions.length * 4)) * 100);
  const perLeak = leaks.map((leak) => {
    const qs = questions.map((q, i) => ({ q, i })).filter((x) => x.q.leak === leak.id);
    const value = qs.reduce((sum, x) => sum + scoreOf(answers[x.i] ?? null), 0);
    return { leak, value, max: qs.length * 4 };
  });
  const biggest = [...perLeak].sort((a, b) => a.value - b.value || a.leak.id - b.leak.id)[0];
  const notSure = answers.filter((a) => a === 5).length;
  return { score, perLeak, biggest, notSure, band: bandFor(score) };
}

export type LevelupResults = ReturnType<typeof scoreResults>;

/** What the browser sends when someone asks for their report. */
export type LevelupSubmission = {
  name: string;
  email: string;
  org: string;
  wantsCall: boolean;
  wantsNotes: boolean;
  pain: string;
  setup: Record<string, string>;
  answers: (Answer | null)[];
  reflection: string;
  tried: string[];
  budget: string;
  token: string;
};
