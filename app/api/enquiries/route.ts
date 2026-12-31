import { NextResponse, type NextRequest } from "next/server";
import {
  createEnquiry,
  getActiveEnquiryTypes,
  getEffectiveMailerSettings,
  updateEnquiryEmailResult,
  validateEnquiryInput,
} from "@/lib/enquiries";
import { sendOwnerEnquiryEmail } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ENQUIRIES_PER_WINDOW = 8;

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  if (
    checkRateLimit(
      "public-enquiries",
      clientIp,
      MAX_ENQUIRIES_PER_WINDOW,
      RATE_WINDOW_MS
    )
  ) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a few minutes and try again." },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Honeypot anti-spam trap: silently accept bot submissions without storing or emailing.
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json(
      { ok: true },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  }

  const allowedTypes = await getActiveEnquiryTypes();
  const validation = validateEnquiryInput(body, allowedTypes);
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  let saved;
  try {
    saved = await createEnquiry(validation.data);
  } catch {
    return NextResponse.json(
      {
        error:
          "Unable to save your enquiry right now. Please try again or call +91-9717570933.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const mailerSettings = await getEffectiveMailerSettings();
  const mailResult = await sendOwnerEnquiryEmail(saved, mailerSettings);
  await updateEnquiryEmailResult(saved.id, mailResult.sent, mailResult.error).catch(
    () => undefined
  );

  return NextResponse.json(
    {
      ok: true,
      id: saved.id,
      emailSent: mailResult.sent,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
