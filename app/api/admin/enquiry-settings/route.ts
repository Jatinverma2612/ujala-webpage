import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  getNotificationEmailSetting,
  saveNotificationEmailSetting,
} from "@/lib/enquiries";
import { isMailerConfigured } from "@/lib/mailer";
import { getMongoClientPromise } from "@/lib/mongodb";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const notificationEmail = await getNotificationEmailSetting();
  return NextResponse.json(
    {
      notificationEmail,
      envFallbackEmailSet: Boolean(
        process.env.OWNER_NOTIFICATION_EMAIL?.trim()
      ),
      smtpConfigured: isMailerConfigured(),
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

  const rawEmail =
    typeof body.notificationEmail === "string" ? body.notificationEmail : "";

  try {
    const result = await saveNotificationEmailSetting(rawEmail);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { ok: true, notificationEmail: result.email },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to save notification email." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
