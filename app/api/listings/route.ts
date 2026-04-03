import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { FilterValidationError, parseFilters, searchListings } from "@/lib/listings-service";

export async function GET(request: NextRequest) {
  try {
    const filters = parseFilters(request.nextUrl.searchParams);
    const data = await searchListings(filters, isAdminRequest(request));
    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof FilterValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
