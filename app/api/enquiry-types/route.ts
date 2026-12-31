import { NextResponse } from "next/server";
import { getActiveEnquiryTypes } from "@/lib/enquiries";

export const dynamic = "force-dynamic";

export async function GET() {
  const types = await getActiveEnquiryTypes();
  return NextResponse.json(
    { types },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
