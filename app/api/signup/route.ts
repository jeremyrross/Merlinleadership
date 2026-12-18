import { NextRequest, NextResponse } from "next/server";
import { clientIp, hashKey, withinLimit } from "@/lib/rate-limit";
import { isLandingSource, landingSources } from "@/lib/smoke-test";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sign-ups from the two smoke-test landing pages go to their own Formspree
// form ("Merlin MVP"), tagged with the page they came from. To swap forms,
// change MVP_FORM_ID here or set MVP_FORMSPREE_ID in Vercel. If both are
// empty, nothing is saved: the visitor still sees the next step.
const MVP_FORM_ID = "xqpbbbzg";
const formspreeId = () => process.env.MVP_FORMSPREE_ID?.trim() || MVP_FORM_ID;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const page = body.page;
  const name = str(body.name, 200);
  const email = str(body.email, 254);

  if (!isLandingSource(page)) return NextResponse.json({ error: "Invalid page" }, { status: 400 });
  if (!name) return NextResponse.json({ error: "Invalid name" }, { status: 400 });
  if (!EMAIL_PATTERN.test(email)) return NextResponse.json({ error: "Invalid email" }, { status: 400 });

  // Cheap checks first: 5 sign-ups per IP per hour.
  if (!(await withinLimit(`signup:ip:${clientIp(req)}`, 5, 3600))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: process.env.TURNSTILE_SECRET_KEY, response: body.token }),
  });
  const verifyData = await verifyRes.json();
  if (!verifyData.success) {
    console.warn("[signup] turnstile rejected:", verifyData["error-codes"], "hostname:", verifyData.hostname);
    return NextResponse.json({ error: "CAPTCHA failed" }, { status: 400 });
  }

  // One recorded sign-up per address per page a day, so repeat clicks don't
  // inflate the count. Repeats still get the success screen.
  if (!(await withinLimit(`signup:${page}:${hashKey(email)}`, 1, 86400))) {
    return NextResponse.json({ success: true });
  }

  const source = landingSources[page];
  const record = {
    _subject: `Smoke test sign-up (${page === "hr" ? "HR page" : "Founders page"}): ${name}`,
    form: "smoke-test-signup",
    "Came from": source.label,
    name,
    email,
    "Ad or post (utm_source)": str(body.utmSource, 100),
    "Campaign (utm_campaign)": str(body.utmCampaign, 100),
    "Referring site": str(body.referrer, 300),
    "Signed up at": new Date().toISOString(),
  };

  const formId = formspreeId();
  if (!formId) {
    console.warn("[signup] MVP_FORMSPREE_ID not set; sign-up not saved:", source.label);
    return NextResponse.json({ success: true, saved: false });
  }

  const formRes = await fetch(`https://formspree.io/f/${formId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(record),
  });
  if (!formRes.ok) {
    console.error("[signup] formspree failed:", formRes.status, await formRes.text().catch(() => ""));
    return NextResponse.json({ error: "Submission failed" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
