import nodemailer from "nodemailer";
import type { EnquiryItem } from "@/lib/enquiries";

interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

function getSmtpConfig(): SmtpConfig | null {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const rawPort = Number.parseInt(process.env.SMTP_PORT || "465", 10);
  const port = Number.isInteger(rawPort) && rawPort > 0 ? rawPort : 465;
  const from = process.env.SMTP_FROM?.trim() || user || "";

  if (!host || !user || !pass) {
    return null;
  }

  return { host, port, user, pass, from };
}

export function isMailerConfigured(): boolean {
  return getSmtpConfig() !== null;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHeaderInjection(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

/**
 * Sends an HTML-escaped notification email to the owner when a new enquiry arrives.
 */
export async function sendOwnerEnquiryEmail(
  enquiry: EnquiryItem,
  recipientEmail?: string
): Promise<{ sent: boolean; error?: string }> {
  const toEmail = stripHeaderInjection(
    recipientEmail?.trim() || process.env.OWNER_NOTIFICATION_EMAIL?.trim() || ""
  );
  if (!toEmail) {
    return {
      sent: false,
      error: "Receiver email not configured in Admin Panel",
    };
  }

  const config = getSmtpConfig();
  if (!config) {
    return { sent: false, error: "Outgoing SMTP not configured in .env" };
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: {
      user: config.user,
      pass: config.pass,
    },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });

  const safeSubject = stripHeaderInjection(
    `[Ujala Pumps] ${enquiry.enquiryType} - ${enquiry.name}`
  );
  const safeReplyTo = stripHeaderInjection(enquiry.email);
  const submittedAt = new Date(enquiry.createdAt).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden;">
      <div style="background-color: #0B1A2E; color: #ffffff; padding: 18px 24px;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 1.5px; color: #E30613; font-weight: bold;">UJALA PUMPS</p>
        <h2 style="margin: 6px 0 0; font-size: 18px;">New Website Enquiry</h2>
      </div>
      <div style="padding: 20px 24px; color: #1e293b; font-size: 14px; line-height: 1.6;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; color: #64748b; width: 140px; vertical-align: top;"><strong>Enquiry Type:</strong></td>
            <td style="padding: 8px 0; font-weight: bold; color: #E30613;">${escapeHtml(enquiry.enquiryType)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b; vertical-align: top;"><strong>Name:</strong></td>
            <td style="padding: 8px 0;">${escapeHtml(enquiry.name)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b; vertical-align: top;"><strong>Phone:</strong></td>
            <td style="padding: 8px 0;">${escapeHtml(enquiry.phone)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b; vertical-align: top;"><strong>Email:</strong></td>
            <td style="padding: 8px 0;">${escapeHtml(enquiry.email)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b; vertical-align: top;"><strong>City / State:</strong></td>
            <td style="padding: 8px 0;">${escapeHtml(enquiry.city || "Not specified")}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b; vertical-align: top;"><strong>Submitted:</strong></td>
            <td style="padding: 8px 0;">${escapeHtml(submittedAt)} IST</td>
          </tr>
        </table>

        <div style="margin-top: 16px; padding: 14px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
          <p style="margin: 0 0 6px; font-size: 12px; color: #64748b; font-weight: bold; text-transform: uppercase;">Message</p>
          <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(enquiry.message || "No message provided.")}</p>
        </div>
      </div>
    </div>
  `;

  const text = [
    "New Ujala Pumps Enquiry",
    `Enquiry Type: ${enquiry.enquiryType}`,
    `Name: ${enquiry.name}`,
    `Phone: ${enquiry.phone}`,
    `Email: ${enquiry.email}`,
    `City / State: ${enquiry.city || "Not specified"}`,
    `Submitted: ${submittedAt} IST`,
    "",
    "Message:",
    enquiry.message || "No message provided.",
  ].join("\n");

  try {
    await transporter.sendMail({
      from: config.from,
      to: toEmail,
      replyTo: safeReplyTo,
      subject: safeSubject,
      text,
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error(
      "Owner enquiry email failed:",
      err instanceof Error ? err.message : "Unknown SMTP error"
    );
    return {
      sent: false,
      error: "Email delivery failed; check SMTP settings.",
    };
  }
}
