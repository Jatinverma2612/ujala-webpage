import nodemailer from "nodemailer";
import type {
  EffectiveMailerSettings,
  EnquiryItem,
} from "@/lib/enquiries";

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

export function isEffectiveMailerReady(
  settings: EffectiveMailerSettings
): boolean {
  return Boolean(
    settings.receiverEmail &&
      settings.senderEmail &&
      settings.smtpHost &&
      settings.appPassword
  );
}

function createSmtpTransporter(settings: EffectiveMailerSettings) {
  return nodemailer.createTransport({
    host: settings.smtpHost,
    port: settings.smtpPort,
    secure: settings.smtpPort === 465,
    auth: {
      user: settings.senderEmail,
      pass: settings.appPassword,
    },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });
}

function formatSmtpError(err: unknown): string {
  const msg = err instanceof Error ? err.message : "";
  if (/535|Invalid login|Username and Password not accepted/i.test(msg)) {
    return "Gmail authentication failed. Check Sender Gmail and 16-digit App Password.";
  }
  if (/ECONNREFUSED|ETIMEDOUT|ENOTFOUND/i.test(msg)) {
    return "Could not connect to mail server. Check SMTP host/port and internet.";
  }
  return "Email delivery failed; check Gmail App Password and settings.";
}

/**
 * Sends an HTML-escaped notification email to the owner when a new enquiry arrives.
 */
export async function sendOwnerEnquiryEmail(
  enquiry: EnquiryItem,
  settings: EffectiveMailerSettings
): Promise<{ sent: boolean; error?: string }> {
  const toEmail = stripHeaderInjection(settings.receiverEmail);
  if (!toEmail) {
    return {
      sent: false,
      error: "Receiver Gmail is not configured in Admin Panel.",
    };
  }

  if (!settings.senderEmail || !settings.appPassword || !settings.smtpHost) {
    return {
      sent: false,
      error: "Sender Gmail / App Password is not configured in Admin Panel.",
    };
  }

  const transporter = createSmtpTransporter(settings);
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
      from: settings.from || settings.senderEmail,
      to: toEmail,
      replyTo: safeReplyTo,
      subject: safeSubject,
      text,
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error("Owner enquiry email failed.");
    return {
      sent: false,
      error: formatSmtpError(err),
    };
  }
}

/**
 * Sends a test email using the saved email configuration from the Admin Panel.
 */
export async function sendTestEnquiryEmail(
  settings: EffectiveMailerSettings
): Promise<{ sent: boolean; error?: string }> {
  const toEmail = stripHeaderInjection(settings.receiverEmail);
  if (!toEmail) {
    return { sent: false, error: "Please save a Receiver Gmail first." };
  }
  if (!settings.senderEmail || !settings.appPassword || !settings.smtpHost) {
    return {
      sent: false,
      error: "Please enter Sender Gmail and Google App Password first.",
    };
  }

  const transporter = createSmtpTransporter(settings);
  const sentAt = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  try {
    await transporter.sendMail({
      from: settings.from || settings.senderEmail,
      to: toEmail,
      subject: "[Ujala Pumps] Test Email Notification",
      text: `Your Ujala Pumps website email alerts are working properly!\n\nReceiver: ${toEmail}\nSender: ${settings.senderEmail}\nTime: ${sentAt} IST`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden;">
          <div style="background-color: #0B1A2E; color: #ffffff; padding: 16px 22px;">
            <p style="margin: 0; font-size: 11px; letter-spacing: 1.5px; color: #E30613; font-weight: bold;">UJALA PUMPS</p>
            <h2 style="margin: 6px 0 0; font-size: 17px;">Test Email Successful</h2>
          </div>
          <div style="padding: 20px 22px; color: #1e293b; font-size: 14px; line-height: 1.6;">
            <p style="margin: 0 0 10px;">Your website enquiry email notifications are configured and working properly.</p>
            <p style="margin: 0; font-size: 13px; color: #475569;"><strong>Receiver Gmail:</strong> ${escapeHtml(toEmail)}<br/><strong>Sender Gmail:</strong> ${escapeHtml(settings.senderEmail)}<br/><strong>Checked:</strong> ${escapeHtml(sentAt)} IST</p>
          </div>
        </div>
      `,
    });
    return { sent: true };
  } catch (err) {
    console.error("Test email failed.");
    return {
      sent: false,
      error: formatSmtpError(err),
    };
  }
}
