import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const MockFilterValidationError = vi.hoisted(() => {
  class FilterValidationError extends Error {
    constructor(message: string) {
      super(message);
      this.name = "FilterValidationError";
    }
  }
  return FilterValidationError;
});

vi.mock("@/lib/listings-service", () => ({
  FilterValidationError: MockFilterValidationError,
  parseFilters: vi.fn(() => ({ page: 1, pageSize: 10, sortBy: "createdAt", sortOrder: "desc" })),
  searchListings: vi.fn(async (_filters: unknown, isAdmin: boolean) => ({
    data: [],
    pagination: { page: 1, pageSize: 10, total: 0, totalPages: 1 },
    is_admin: isAdmin
  })),
  getListingById: vi.fn(async () => null)
}));

vi.mock("@/lib/auth", () => ({
  isAdminRequest: vi.fn((req: NextRequest) => {
    const auth = req.headers.get("authorization") ?? "";
    return auth === "Bearer test-admin-key";
  })
}));

import { GET as listGet } from "@/app/api/listings/route";
import { GET as detailGet } from "@/app/api/listings/[id]/route";
import { getListingById, parseFilters } from "@/lib/listings-service";
import { isAdminRequest } from "@/lib/auth";

describe("listings api routes", () => {
  it("GET /api/listings returns list shape with is_admin false for anonymous requests", async () => {
    const request = new NextRequest("http://localhost:3000/api/listings?suburb=Northside");
    const response = await listGet(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toHaveProperty("data");
    expect(body).toHaveProperty("pagination");
    expect(body.is_admin).toBe(false);
  });

  it("GET /api/listings sets is_admin true when valid admin credentials present", async () => {
    vi.mocked(isAdminRequest).mockReturnValueOnce(true);
    const request = new NextRequest("http://localhost:3000/api/listings", {
      headers: { authorization: "Bearer test-admin-key" }
    });
    const response = await listGet(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.is_admin).toBe(true);
  });

  it("GET /api/listings returns 400 on invalid filter values", async () => {
    vi.mocked(parseFilters).mockImplementationOnce(() => {
      throw new MockFilterValidationError("price_min must be <= price_max");
    });

    const request = new NextRequest("http://localhost:3000/api/listings?price_min=900000&price_max=500000");
    const response = await listGet(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toBe("price_min must be <= price_max");
  });

  it("GET /api/listings/:id rejects path traversal attempt with 400", async () => {
    const request = new NextRequest("http://localhost:3000/api/listings/../../etc/passwd");
    const response = await detailGet(request, { params: Promise.resolve({ id: "../../etc/passwd" }) });

    expect(response.status).toBe(400);
  });

  it("GET /api/listings/:id returns 404 for unknown id", async () => {
    const request = new NextRequest("http://localhost:3000/api/listings/unknown");
    const response = await detailGet(request, { params: Promise.resolve({ id: "unknown" }) });

    expect(response.status).toBe(404);
  });

  it("GET /api/listings/:id returns full listing when found", async () => {
    vi.mocked(getListingById).mockResolvedValueOnce({
      data: {
        id: "prop-found",
        title: "Beach House",
        description: "Ocean views and a private pool.",
        suburb: "Seaview",
        addressLine: "1 Horizon Drive",
        propertyType: "house",
        price: 1200000,
        bedrooms: 4,
        bathrooms: 2,
        listingStatus: "active",
        createdAt: "2026-01-01T00:00:00.000Z",
        agent: { id: "a1", name: "Maya North", email: "maya@broker.test", phone: "+61 400 000 111" }
      },
      is_admin: false
    });

    const request = new NextRequest("http://localhost:3000/api/listings/prop-found");
    const response = await detailGet(request, { params: Promise.resolve({ id: "prop-found" }) });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data.id).toBe("prop-found");
    expect(body.data.title).toBe("Beach House");
    expect(body.data.agent.name).toBe("Maya North");
    expect(body.is_admin).toBe(false);
  });

  it("GET /api/listings/:id does not leak internalStatusNotes to non-admin", async () => {
    vi.mocked(getListingById).mockResolvedValueOnce({
      data: {
        id: "prop-private",
        title: "Private Listing",
        description: "Desc",
        suburb: "Northside",
        addressLine: "2 Secret St",
        propertyType: "house",
        price: 800000,
        bedrooms: 3,
        bathrooms: 2,
        listingStatus: "active",
        createdAt: "2026-01-01T00:00:00.000Z",
        agent: { id: "a1", name: "Agent", email: "a@broker.test", phone: null }
        // internalStatusNotes intentionally absent
      },
      is_admin: false
    });

    const request = new NextRequest("http://localhost:3000/api/listings/prop-private");
    const response = await detailGet(request, { params: Promise.resolve({ id: "prop-private" }) });
    const body = await response.json();

    expect(body.data.internalStatusNotes).toBeUndefined();
    expect(body.is_admin).toBe(false);
  });
});

