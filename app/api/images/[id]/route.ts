import { NextResponse, type NextRequest } from "next/server";
import { getUploadedImage } from "@/lib/images";
import { getMongoClientPromise } from "@/lib/mongodb";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!getMongoClientPromise()) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const { id } = await context.params;

  try {
    const result = await getUploadedImage(id);
    if (!result) {
      return new NextResponse("Not Found", { status: 404 });
    }

    return new NextResponse(new Uint8Array(result.buffer), {
      status: 200,
      headers: {
        "Content-Type": result.contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
