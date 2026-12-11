import { Resend } from "resend";
import { getEventSettings } from "./settings";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatEventDate(iso: string) {
  const ev = new Date(iso);
  if (Number.isNaN(ev.getTime())) return "To be announced";
  return (
    ev.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }) +
    " · " +
    ev.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
  );
}

function getMailConfig() {
  const apiKey = process.env.RESEND_API_KEY || "";
  const from =
    process.env.MAIL_FROM || "THE EI8HT <info@theei8ht.org>";
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.theei8ht.org";

  return { apiKey, from, siteUrl };
}

export function isMailConfigured() {
  return Boolean(getMailConfig().apiKey);
}

function buildWelcomeEmail(input: {
  firstName: string;
  email: string;
  eventDateLabel: string;
  venue: string;
  siteUrl: string;
}) {
  const name = escapeHtml(input.firstName);
  const email = escapeHtml(input.email);
  const eventDate = escapeHtml(input.eventDateLabel);
  const venue = escapeHtml(input.venue);
  const siteUrl = escapeHtml(input.siteUrl);

  const subject = "Welcome to THE EI8HT — you're registered";

  const text = [
    `Hi ${input.firstName},`,
    "",
    "Thank you for registering for THE EI8HT event.",
    "",
    `Email: ${input.email}`,
    `Date: ${input.eventDateLabel}`,
    `Venue: ${input.venue}`,
    "",
    `Log in on the site to unlock the promo video: ${input.siteUrl}`,
    "",
    "We look forward to seeing you.",
    "",
    "— THE EI8HT",
    "info@theei8ht.org",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#0b0b0d;font-family:Arial,Helvetica,sans-serif;color:#f5f5f7;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0b0b0d;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#141418;border:1px solid #2a2a30;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:28px 28px 8px;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#d4b27a;">
                THE EI8HT
              </td>
            </tr>
            <tr>
              <td style="padding:8px 28px 0;font-size:26px;line-height:1.3;font-weight:700;color:#ffffff;">
                Welcome, ${name}.
              </td>
            </tr>
            <tr>
              <td style="padding:14px 28px 0;font-size:15px;line-height:1.7;color:#c8c8d0;">
                Thank you for registering. Your place is reserved — log in on the website with this email and your password to unlock the promo video.
              </td>
            </tr>
            <tr>
              <td style="padding:22px 28px 0;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0f0f12;border:1px solid #2a2a30;border-radius:12px;">
                  <tr>
                    <td style="padding:16px 18px;font-size:14px;line-height:1.7;color:#d6d6dc;">
                      <div><strong style="color:#d4b27a;">Email</strong><br />${email}</div>
                      <div style="margin-top:12px;"><strong style="color:#d4b27a;">Date</strong><br />${eventDate}</div>
                      <div style="margin-top:12px;"><strong style="color:#d4b27a;">Venue</strong><br />${venue}</div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px 8px;" align="center">
                <a href="${siteUrl}" style="display:inline-block;background:#d4b27a;color:#111114;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:999px;">
                  Open THE EI8HT
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 28px 28px;font-size:12px;line-height:1.6;color:#8b8b96;text-align:center;">
                Sent from info@theei8ht.org<br />
                Men at work to build a prosperous community
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}

/** Best-effort welcome email. Never throws — registration must still succeed. */
export async function sendWelcomeEmail(input: {
  firstName: string;
  email: string;
}) {
  const cfg = getMailConfig();
  if (!cfg.apiKey) {
    console.warn(
      "Welcome email skipped: set RESEND_API_KEY in .env.local (Microsoft 365 SMTP AUTH is disabled for this tenant)."
    );
    return { sent: false as const, reason: "not_configured" as const };
  }

  try {
    const settings = await getEventSettings();
    const { subject, text, html } = buildWelcomeEmail({
      firstName: input.firstName,
      email: input.email,
      eventDateLabel: formatEventDate(settings.event_date),
      venue: settings.venue,
      siteUrl: cfg.siteUrl,
    });

    const resend = new Resend(cfg.apiKey);
    const { error } = await resend.emails.send({
      from: cfg.from,
      to: input.email,
      replyTo: "info@theei8ht.org",
      subject,
      text,
      html,
    });

    if (error) {
      console.error("sendWelcomeEmail:", error);
      return { sent: false as const, reason: "send_failed" as const };
    }

    return { sent: true as const };
  } catch (err) {
    console.error("sendWelcomeEmail:", err);
    return { sent: false as const, reason: "send_failed" as const };
  }
}
