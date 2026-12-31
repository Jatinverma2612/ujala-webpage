import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  deleteEnquiry,
  isValidEnquiryStatus,
  updateEnquiryStatus,
} from "@/lib/enquiries";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!isValidEnquiryStatus(body.status)) {
    return NextResponse.json(
      { error: "Invalid status value." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const updated = await updateEnquiryStatus(id, body.status);
    if (!updated) {
      return NextResponse.json(
        { error: "Enquiry not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { ok: true, enquiry: updated },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to update enquiry status." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { id } = await context.params;
  try {
    const deleted = await deleteEnquiry(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Enquiry not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { ok: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to delete enquiry." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
