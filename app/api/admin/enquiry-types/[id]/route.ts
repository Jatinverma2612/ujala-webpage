import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  deleteEnquiryType,
  updateEnquiryType,
  validateEnquiryTypeInput,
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

  const patch: Partial<{ label: string; order: number; active: boolean }> = {};

  if (body.label !== undefined) {
    const check = validateEnquiryTypeInput({
      label: body.label,
      order: body.order ?? 1,
      active: body.active ?? true,
    });
    if (!check.ok) {
      return NextResponse.json(
        { error: check.error },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
    patch.label = check.data.label;
  }

  if (body.order !== undefined) {
    const parsedOrder = Number(body.order);
    if (!Number.isInteger(parsedOrder) || parsedOrder < 0 || parsedOrder > 9999) {
      return NextResponse.json(
        { error: "Order must be a whole number between 0 and 9999." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
    patch.order = parsedOrder;
  }

  if (body.active !== undefined) {
    if (typeof body.active !== "boolean") {
      return NextResponse.json(
        { error: "Active flag must be boolean." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
    patch.active = body.active;
  }

  try {
    const updated = await updateEnquiryType(id, patch);
    if (!updated) {
      return NextResponse.json(
        { error: "Enquiry type not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    revalidatePath("/");
    return NextResponse.json(
      { ok: true, type: updated },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "DUPLICATE_LABEL") {
      return NextResponse.json(
        { error: "An enquiry type with this label already exists." },
        { status: 409, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { error: "Failed to update enquiry type." },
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
    const deleted = await deleteEnquiryType(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Enquiry type not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    revalidatePath("/");
    return NextResponse.json(
      { ok: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to delete enquiry type." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
