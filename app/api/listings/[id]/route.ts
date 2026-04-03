import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { getListingById } from "@/lib/listings-service";

const VALID_ID = /^[a-z0-9_-]{1,64}$/i;

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    if (!VALID_ID.test(id)) {
      return NextResponse.json({ error: "Invalid listing id" }, { status: 400 });
    }

    const listing = await getListingById(id, isAdminRequest(request));

    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    return NextResponse.json(listing);
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
