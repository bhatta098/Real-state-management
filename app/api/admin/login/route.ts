import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "admin_token";
const COOKIE_MAX_AGE = 60 * 60 * 8; 


export async function POST(request: NextRequest) {
  const adminKey = process.env.ADMIN_API_KEY;

  if (!adminKey) {
    return NextResponse.json(
      { error: "Admin access is not configured on this server" },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    typeof (body as Record<string, unknown>).key !== "string"
  ) {
    return NextResponse.json({ error: "Missing key field" }, { status: 400 });
  }

  const provided = (body as Record<string, string>).key;

  if (provided !== adminKey) {
    return NextResponse.json({ error: "Invalid key" }, { status: 401 });
  }

  const response = NextResponse.json({ is_admin: true });
  response.cookies.set(COOKIE_NAME, adminKey, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
  return response;
}

//  clears the session cookie
export async function DELETE() {
  const response = NextResponse.json({ is_admin: false });
  response.cookies.delete(COOKIE_NAME);
  return response;
}
