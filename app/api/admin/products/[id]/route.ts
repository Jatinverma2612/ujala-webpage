import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  deleteProduct,
  updateProduct,
  validateProductInput,
} from "@/lib/products";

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

  const validation = validateProductInput(body);
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const updated = await updateProduct(id, {
      title: validation.data.title,
      shortDescription: validation.data.shortDescription,
      image: validation.data.image,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    revalidatePath("/");
    return NextResponse.json(
      { ok: true, product: updated },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to update product." },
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
    const deleted = await deleteProduct(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Product not found." },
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
      { error: "Failed to delete product." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
