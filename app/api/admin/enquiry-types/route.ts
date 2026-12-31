import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  createEnquiryType,
  getAllEnquiryTypesAdmin,
  seedDefaultEnquiryTypesIfEmpty,
  validateEnquiryTypeInput,
} from "@/lib/enquiries";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const result = await getAllEnquiryTypesAdmin();
  if (result.dbError) {
    return NextResponse.json(
      { error: result.dbError, types: [], dbConfigured: result.dbConfigured },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(result, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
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

  if (body.action === "seed") {
    try {
      const seedResult = await seedDefaultEnquiryTypesIfEmpty();
      revalidatePath("/");
      const updated = await getAllEnquiryTypesAdmin();
      return NextResponse.json(
        { ok: true, ...seedResult, types: updated.types },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    } catch {
      return NextResponse.json(
        { error: "Failed to initialize default enquiry types." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  const validation = validateEnquiryTypeInput(body);
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const item = await createEnquiryType(validation.data);
    revalidatePath("/");
    return NextResponse.json(
      { ok: true, type: item },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "DUPLICATE_LABEL") {
      return NextResponse.json(
        { error: "An enquiry type with this label already exists." },
        { status: 409, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { error: "Failed to save enquiry type." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
