import { site, absoluteUrl } from "@/lib/site";
import type { LevelupResults } from "@/components/levelup/scoring";

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// The workbook PDF lives at an unlisted address on the site (public/files/getting-ready-to-level-up-5s9pef33.pdf).
// Nothing on the site links to it and it's kept out of search (see next.config.mjs).
// LEVELUP_WORKBOOK_URL can point the email somewhere else if the file ever moves.
export const WORKBOOK_PATH = "/files/getting-ready-to-level-up-5s9pef33.pdf";
const workbookUrl = () => process.env.LEVELUP_WORKBOOK_URL?.trim() || absoluteUrl(WORKBOOK_PATH);

// Mailing address for the footer (Canada's anti-spam law expects one).
// Set MAILING_ADDRESS to a PO box or virtual mailbox. Left unset, the line is hidden.
const mailingAddress = () => process.env.MAILING_ADDRESS?.trim() || "";

export type LevelupReport = {
  name: string;
  email: string;
  pain: string;
  reflection: string;
  results: LevelupResults;
};

export function buildLevelupReportEmail(r: LevelupReport): { subject: string; html: string; text: string } {
  const { score, band, perLeak, biggest, notSure } = r.results;
  const first = r.name.trim().split(" ")[0] || "";
  const workbook = workbookUrl();
  const subject = `Your Leadership Readiness Score: ${score}`;
  const p = (body: string) =>
    `<p style="margin:0 0 14px 0;font-family:${SANS};font-size:16px;line-height:1.6;color:#2c2c2b;">${body}</p>`;
  const label = (t: string) =>
    `<div style="margin:28px 0 10px 0;font-family:${SANS};font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#08677b;">${t}</div>`;
  const quote = (t: string) =>
    `<div style="margin:0 0 14px 0;padding:14px 18px;background:#f7f7f6;border-radius:10px;font-family:${SERIF};font-style:italic;font-size:16px;line-height:1.6;color:#2c2c2b;white-space:pre-wrap;">${esc(t.trim())}</div>`;

  const rows = perLeak
    .map(({ leak, value, max }) => {
      const pct = Math.round((value / max) * 100);
      const weak = leak.id === biggest.leak.id;
      return `<tr>
        <td style="padding:8px 0;font-family:${SANS};font-size:15px;color:#1a1a19;${weak ? "font-weight:600;" : ""}">${esc(leak.name)}${weak ? " &middot; biggest gap" : ""}</td>
        <td style="padding:8px 0 8px 12px;font-family:${SANS};font-size:15px;color:#1a1a19;text-align:right;white-space:nowrap;">${value} of ${max}</td>
      </tr>
      <tr><td colspan="2" style="padding:0 0 6px 0;">
        <div style="height:6px;background:#ececeb;border-radius:3px;"><div style="height:6px;width:${pct}%;background:${weak ? "#ff914d" : "#08677b"};border-radius:3px;"></div></div>
      </td></tr>`;
    })
    .join("");

  const steps = biggest.leak.steps
    .map((s, i) => `<tr><td style="padding:6px 10px 6px 0;vertical-align:top;font-family:${SANS};font-size:15px;color:#ff914d;font-weight:600;">${i + 1}.</td><td style="padding:6px 0;font-family:${SANS};font-size:15px;line-height:1.55;color:#2c2c2b;">${esc(s)}</td></tr>`)
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background-color:#f7f7f6;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f7f7f6;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;background-color:#ffffff;border:1px solid #dcdcda;border-radius:14px;overflow:hidden;">
  <tr><td style="background-color:#0e0e0d;padding:24px 36px;"><span style="font-family:${SERIF};font-style:italic;font-size:20px;color:#ffffff;">${esc(site.name)}</span></td></tr>
  <tr><td style="padding:36px;">
    <h1 style="margin:0 0 18px 0;font-family:${SERIF};font-style:italic;font-weight:500;font-size:26px;color:#1a1a19;">${first ? `${esc(first)}, here's your full report.` : "Here's your full report."}</h1>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 18px 0;"><tr>
      <td style="width:96px;vertical-align:top;"><div style="font-family:${SERIF};font-size:48px;line-height:1;color:#08677b;">${score}</div><div style="font-family:${SANS};font-size:12px;color:#737373;">out of 100</div></td>
      <td style="vertical-align:top;"><div style="font-family:${SANS};font-size:18px;font-weight:600;color:#1a1a19;">${esc(band.name)}</div><div style="margin-top:6px;font-family:${SANS};font-size:15px;line-height:1.55;color:#2c2c2b;">${esc(band.meaning)}</div></td>
    </tr></table>
    ${notSure ? p(`You answered "Not sure" ${notSure === 1 ? "once" : `${notSure} times`}. Those count low on purpose: if nobody can tell whether something is happening, nobody is checking.`) : ""}
    ${r.pain.trim() ? label("What you said at the start") + quote(r.pain) : ""}
    ${label("Your six gaps")}
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${rows}</table>
    ${label(`Where to start: ${esc(biggest.leak.name)}`)}
    ${p(esc(biggest.leak.short))}
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${steps}</table>
    ${r.reflection.trim() ? label("What you'd change first") + quote(r.reflection) : ""}
    ${
      workbook
        ? label("Your Level Up workbook") +
          p("Getting Ready to Level Up is yours to keep. Hand it to someone you're getting ready for their next role.") +
          `<p style="margin:4px 0 18px 0;"><a href="${esc(workbook)}" style="display:inline-block;padding:12px 22px;border-radius:6px;background:#f97316;font-family:${SANS};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">Download the workbook (PDF)</a></p>`
        : p("Your copy of the Level Up workbook, Getting Ready to Level Up, follows in a separate email.")
    }
    ${p(`If you'd like to talk any of this through, just reply. It comes straight to me.`)}
    <p style="margin:24px 0 0 0;font-family:${SERIF};font-style:italic;font-size:18px;color:#1a1a19;">Jeremy</p>
  </td></tr>
  <tr><td style="padding:0 36px 28px 36px;">
    <p style="margin:0;font-family:${SANS};font-size:12px;line-height:1.6;color:#737373;">You're getting this because you asked for your results at <a href="${site.url}/levelup" style="color:#737373;">${esc(site.url.replace(/^https?:\/\//, ""))}/levelup</a>.${mailingAddress() ? `<br>${esc(mailingAddress())}` : ""}</p>
  </td></tr>
</table></td></tr></table>
</body></html>`;

  const text = [
    first ? `${first}, here's your full report.` : "Here's your full report.",
    "",
    `Your Leadership Readiness Score: ${score} out of 100 (${band.name})`,
    band.meaning,
    ...(r.pain.trim() ? ["", "What you said at the start:", r.pain.trim()] : []),
    "",
    "Your six gaps:",
    ...perLeak.map(({ leak, value, max }) => `- ${leak.name}: ${value} of ${max}${leak.id === biggest.leak.id ? " (biggest gap)" : ""}`),
    "",
    `Where to start: ${biggest.leak.name}`,
    biggest.leak.short,
    ...biggest.leak.steps.map((s, i) => `${i + 1}. ${s}`),
    ...(r.reflection.trim() ? ["", "What you'd change first:", r.reflection.trim()] : []),
    "",
    workbook
      ? `Your Level Up workbook, Getting Ready to Level Up, is yours to keep. Hand it to someone you're getting ready for their next role.\nDownload the workbook (PDF): ${workbook}`
      : "Your copy of the Level Up workbook, Getting Ready to Level Up, follows in a separate email.",
    "",
    "If you'd like to talk any of this through, just reply. It comes straight to me.",
    "",
    "Jeremy",
    "",
    `You're getting this because you asked for your results at ${site.url}/levelup.`,
    ...(mailingAddress() ? [mailingAddress()] : []),
  ].join("\n");

  return { subject, html, text };
}

export async function sendLevelupReport(r: LevelupReport): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[levelup-email] RESEND_API_KEY not set; skipping report email");
    return;
  }
  const { subject, html, text } = buildLevelupReportEmail(r);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `Jeremy Ross <${site.email}>`,
      to: [r.email],
      reply_to: site.email,
      subject,
      html,
      text,
      headers: { "List-Unsubscribe": `<mailto:${site.email}?subject=Unsubscribe>` },
    }),
  });
  if (!res.ok) {
    throw new Error(`Resend ${res.status}: ${await res.text()}`);
  }
}
