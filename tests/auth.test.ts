import { describe, expect, it, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/auth";

const ADMIN_KEY = "test-secret-key";

afterEach(() => {
  delete process.env.ADMIN_API_KEY;
});

function makeRequest(headers: Record<string, string> = {}, cookieHeader = "") {
  const req = new NextRequest("http://localhost:3000/api/listings", { headers });

  if (cookieHeader) {
    return new NextRequest("http://localhost:3000/api/listings", {
      headers: { ...headers, cookie: cookieHeader }
    });
  }
  return req;
}

describe("isAdminRequest", () => {
  it("returns false when ADMIN_API_KEY is not configured", () => {
    delete process.env.ADMIN_API_KEY;
    const req = makeRequest({ authorization: `Bearer ${ADMIN_KEY}` });
    expect(isAdminRequest(req)).toBe(false);
  });

  it("returns true for a valid Bearer token", () => {
    process.env.ADMIN_API_KEY = ADMIN_KEY;
    const req = makeRequest({ authorization: `Bearer ${ADMIN_KEY}` });
    expect(isAdminRequest(req)).toBe(true);
  });

  it("is case-insensitive for the Bearer scheme keyword", () => {
    process.env.ADMIN_API_KEY = ADMIN_KEY;
    const req = makeRequest({ authorization: `bearer ${ADMIN_KEY}` });
    expect(isAdminRequest(req)).toBe(true);
  });

  it("returns false for a wrong Bearer token", () => {
    process.env.ADMIN_API_KEY = ADMIN_KEY;
    const req = makeRequest({ authorization: "Bearer wrong-key" });
    expect(isAdminRequest(req)).toBe(false);
  });

  it("returns false for a missing Authorization header", () => {
    process.env.ADMIN_API_KEY = ADMIN_KEY;
    const req = makeRequest();
    expect(isAdminRequest(req)).toBe(false);
  });

  it("returns true for a valid admin_token cookie", () => {
    process.env.ADMIN_API_KEY = ADMIN_KEY;
    const req = makeRequest({}, `admin_token=${ADMIN_KEY}`);
    expect(isAdminRequest(req)).toBe(true);
  });

  it("returns false for a wrong admin_token cookie", () => {
    process.env.ADMIN_API_KEY = ADMIN_KEY;
    const req = makeRequest({}, "admin_token=wrong-key");
    expect(isAdminRequest(req)).toBe(false);
  });

  it("cookie takes precedence over a wrong Bearer token", () => {
    process.env.ADMIN_API_KEY = ADMIN_KEY;

    const req = makeRequest(
      { authorization: "Bearer wrong-key" },
      `admin_token=${ADMIN_KEY}`
    );
    expect(isAdminRequest(req)).toBe(true);
  });
});
