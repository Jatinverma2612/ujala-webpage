import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getAllEnquiriesAdmin } from "@/lib/enquiries";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const result = await getAllEnquiriesAdmin();
  if (result.dbError) {
    return NextResponse.json(
      { error: result.dbError, enquiries: [], dbConfigured: result.dbConfigured },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(result, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
