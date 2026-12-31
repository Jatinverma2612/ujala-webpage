import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  getEffectiveMailerSettings,
  getEmailSettingsSafe,
  saveEmailSettings,
} from "@/lib/enquiries";
import {
  isEffectiveMailerReady,
  sendTestEnquiryEmail,
} from "@/lib/mailer";
import { getMongoClientPromise } from "@/lib/mongodb";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const [settings, effective] = await Promise.all([
    getEmailSettingsSafe(),
    getEffectiveMailerSettings(),
  ]);

  return NextResponse.json(
    {
      settings,
      alertsReady: isEffectiveMailerReady(effective),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!getMongoClientPromise()) {
    return NextResponse.json(
      { error: "MongoDB is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const result = await saveEmailSettings(body);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const effective = await getEffectiveMailerSettings();
    return NextResponse.json(
      {
        ok: true,
        settings: result.settings,
        alertsReady: isEffectiveMailerReady(effective),
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to save email settings." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (body.action !== "test") {
    return NextResponse.json(
      { error: "Unsupported action." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const effective = await getEffectiveMailerSettings();
  const result = await sendTestEnquiryEmail(effective);

  if (!result.sent) {
    return NextResponse.json(
      { error: result.error || "Test email failed." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { ok: true, receiverEmail: effective.receiverEmail },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
