import { NextRequest, NextResponse } from "next/server";
import { clientIp, hashKey, withinLimit } from "@/lib/rate-limit";
import { sendLevelupReport } from "@/lib/levelup-email";
import { budgetOptions, questions, setupQuestions, triedOptions } from "@/components/levelup/data";
import { isLandingSource, landingSources } from "@/lib/smoke-test";
import { answerLabel, scoreResults, type Answer } from "@/components/levelup/scoring";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Every /levelup submission is recorded in the "Merlin MVP" Formspree form.
// LEVELUP_FORMSPREE_ID can point it elsewhere without a code change.
const formspreeId = () => process.env.LEVELUP_FORMSPREE_ID?.trim() || "xqpbbbzg";

const str = (v: unknown, max: number) => (typeof v === "string" && v.length <= max ? v.trim() : null);

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = str(body.name, 200);
  const email = str(body.email, 254);
  const org = str(body.org ?? "", 200);
  const pain = str(body.pain ?? "", 4000);
  const reflection = str(body.reflection ?? "", 4000);
  const budget = str(body.budget ?? "", 40);
  const wantsCall = body.wantsCall === true;
  const wantsNotes = body.wantsNotes === true;

  if (!name) return NextResponse.json({ error: "Invalid name" }, { status: 400 });
  if (!email || !EMAIL_PATTERN.test(email)) return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  if (org === null || pain === null || reflection === null || budget === null) {
    return NextResponse.json({ error: "Invalid answers" }, { status: 400 });
  }

  const answers = body.answers;
  if (
    !Array.isArray(answers) ||
    answers.length !== questions.length ||
    !answers.every((a) => a === null || (Number.isInteger(a) && a >= 0 && a <= 5))
  ) {
    return NextResponse.json({ error: "Invalid answers" }, { status: 400 });
  }

  const setupIn = (body.setup ?? {}) as Record<string, unknown>;
  const setup: Record<string, string> = {};
  for (const q of setupQuestions) {
    const v = setupIn[q.id];
    const choice = q.choices.find((c) => c.value === v);
    setup[q.prompt] = choice ? choice.label : "No answer";
  }

  const triedIn = Array.isArray(body.tried) ? body.tried : [];
  const tried = triedOptions.filter((o) => triedIn.includes(o.value)).map((o) => o.label);
  const budgetLabel = budgetOptions.find((o) => o.value === budget)?.label ?? "No answer";

  // Cheap checks first: 5 submissions per IP per hour.
  if (!(await withinLimit(`levelup:ip:${clientIp(req)}`, 5, 3600))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: process.env.TURNSTILE_SECRET_KEY, response: body.token }),
  });
  const verifyData = await verifyRes.json();
  if (!verifyData.success) {
    console.warn("[levelup] turnstile rejected:", verifyData["error-codes"], "hostname:", verifyData.hostname);
    return NextResponse.json({ error: "CAPTCHA failed" }, { status: 400 });
  }

  // Each address gets at most 2 reports a day, so nobody can be email-bombed
  // through this form. Extra attempts quietly succeed without sending anything.
  if (!(await withinLimit(`levelup:email:${hashKey(email)}`, 2, 86400))) {
    return NextResponse.json({ success: true });
  }

  // Scores are always worked out here, never taken from the browser.
  const typed = answers as (Answer | null)[];
  const results = scoreResults(typed);

  const record: Record<string, string | number> = {
    _subject: `Level Up diagnostic: ${name}${org ? ` (${org})` : ""}, score ${results.score}`,
    form: "levelup",
    "Came from": isLandingSource(body.source) ? landingSources[body.source].label : "Direct to /levelup",
    name,
    email,
    organization: org || "",
    "Wants a call": wantsCall ? "Yes" : "No",
    "Wants leadership notes": wantsNotes ? "Yes" : "No",
    Score: results.score,
    Band: results.band.name,
    "Biggest gap": results.biggest.leak.name,
    "Not sure answers": results.notSure,
  };
  for (const { leak, value, max } of results.perLeak) {
    record[`Gap ${leak.id}: ${leak.name}`] = `${value} of ${max}`;
  }
  for (const [prompt, label] of Object.entries(setup)) record[prompt] = label;
  record["Biggest pain point (their words)"] = pain || "";
  questions.forEach((q, i) => {
    record[`Q${i + 1}: ${q.text}`] = answerLabel(typed[i]);
  });
  record["What they'd change first (their words)"] = reflection || "";
  record["Tried so far"] = tried.length ? tried.join(", ") : "No answer";
  record["Budget"] = budgetLabel;
  record["Submitted at"] = new Date().toISOString();

  const formRes = await fetch(`https://formspree.io/f/${formspreeId()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(record),
  });
  if (!formRes.ok) {
    console.error("[levelup] formspree failed:", formRes.status, await formRes.text().catch(() => ""));
    return NextResponse.json({ error: "Submission failed" }, { status: 500 });
  }

  // The submission is already recorded; a failed email must not undo that.
  try {
    await sendLevelupReport({ name, email, pain: pain || "", reflection: reflection || "", results });
  } catch (error) {
    console.error("[levelup] report email failed:", error);
  }

  return NextResponse.json({ success: true });
}
