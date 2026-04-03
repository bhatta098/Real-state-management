import type { NextRequest } from "next/server";

// Checks if the request has valid admin credentials.
// Looks for a cookie first (set after POST /api/admin/login), then falls back
// to a Bearer token for scripted/server-to-server use.
// Returns false if ADMIN_API_KEY isn't configured — fail safe.
export function isAdminRequest(request: NextRequest): boolean {
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey) return false;

  const cookie = request.cookies.get("admin_token")?.value ?? "";
  if (cookie === adminKey) return true;

  const auth = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(auth);
  return match?.[1] === adminKey;
}
