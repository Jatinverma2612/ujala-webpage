import { NextResponse } from "next/server";
import { getActiveProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = await getActiveProducts();
  return NextResponse.json(
    { products },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
