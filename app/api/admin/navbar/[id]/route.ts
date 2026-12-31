import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  deleteNavbarLink,
  isSafeNavHref,
  updateNavbarLink,
  type NavbarLinkInput,
} from "@/lib/navbar";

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

  const patch: Partial<NavbarLinkInput> = {};

  if (body.label !== undefined) {
    const label = typeof body.label === "string" ? body.label.trim() : "";
    if (label.length < 1 || label.length > 40) {
      return NextResponse.json(
        { error: "Tag label must be between 1 and 40 characters." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
    patch.label = label;
  }

  if (body.href !== undefined) {
    const href = typeof body.href === "string" ? body.href.trim() : "";
    if (!isSafeNavHref(href)) {
      return NextResponse.json(
        {
          error:
            "Link must be a section (#about), relative path (/page), or https:// URL.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
    patch.href = href;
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

  if (body.isDefaultActive !== undefined) {
    if (typeof body.isDefaultActive !== "boolean") {
      return NextResponse.json(
        { error: "Highlight flag must be boolean." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
    patch.isDefaultActive = body.isDefaultActive;
  }

  try {
    const updated = await updateNavbarLink(id, patch);
    if (!updated) {
      return NextResponse.json(
        { error: "Navbar tag not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    revalidatePath("/");
    return NextResponse.json(
      { ok: true, link: updated },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to update navbar tag." },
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
    const deleted = await deleteNavbarLink(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Navbar tag not found." },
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
      { error: "Failed to delete navbar tag." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
