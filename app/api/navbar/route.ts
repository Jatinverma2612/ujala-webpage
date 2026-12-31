import { NextResponse } from "next/server";
import { getActiveNavbarLinks } from "@/lib/navbar";

export const dynamic = "force-dynamic";

export async function GET() {
  const links = await getActiveNavbarLinks();
  return NextResponse.json(
    { links },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
