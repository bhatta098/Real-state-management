import { describe, expect, it, vi, beforeEach } from "vitest";
import { FilterValidationError, buildWhere, parseFilters, searchListings } from "@/lib/listings-service";

//  mocked data so these run without a real DB connection
vi.mock("@/lib/listings-repository", () => ({
  findListings: vi.fn(),
  findListingById: vi.fn()
}));

import { findListings } from "@/lib/listings-repository";

describe("listings service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("clamps page to minimum 1 and page_size to max 50", () => {
    const params = new URLSearchParams("suburb=Northside&price_min=500000&page=0&page_size=100");
    const parsed = parseFilters(params);

    expect(parsed.suburb).toBe("Northside");
    expect(parsed.priceMin).toBe(500000);
    expect(parsed.page).toBe(1);
    expect(parsed.pageSize).toBe(50);
  });

  it("parses sort params with valid values", () => {
    const params = new URLSearchParams("sort_by=price&sort_order=asc");
    const parsed = parseFilters(params);

    expect(parsed.sortBy).toBe("price");
    expect(parsed.sortOrder).toBe("asc");
  });

  it("ignores unknown sort_by/sort_order and falls back to defaults", () => {
    const params = new URLSearchParams("sort_by=invalid&sort_order=sideways");
    const parsed = parseFilters(params);

    expect(parsed.sortBy).toBe("createdAt");
    expect(parsed.sortOrder).toBe("desc");
  });

  it("rejects negative price_min", () => {
    const params = new URLSearchParams("price_min=-1");
    expect(() => parseFilters(params)).toThrow(FilterValidationError);
    expect(() => parseFilters(params)).toThrow("price_min must be >= 0");
  });

  it("rejects when price_min is higher than price_max", () => {
    const params = new URLSearchParams("price_min=900000&price_max=500000");
    expect(() => parseFilters(params)).toThrow(FilterValidationError);
    expect(() => parseFilters(params)).toThrow("price_min must be <= price_max");
  });

  it("rejects negative beds value", () => {
    const params = new URLSearchParams("beds=-2");
    expect(() => parseFilters(params)).toThrow(FilterValidationError);
  });

  it("builds price range and keyword AND clauses correctly", () => {
    const where = buildWhere({
      suburb: "Northside",
      priceMin: 500000,
      priceMax: 900000,
      beds: 3,
      baths: 2,
      propertyType: "house",
      keyword: "river",
      sortBy: "price",
      sortOrder: "asc",
      page: 1,
      pageSize: 10
    });

    expect(where.suburb).toEqual({ equals: "Northside", mode: "insensitive" });
    expect(where.price).toEqual({ gte: 500000, lte: 900000 });
    expect(where.propertyType).toEqual({ equals: "house", mode: "insensitive" });
    // single keyword word — should produce one AND entry with multiple OR clauses
    expect(Array.isArray(where.AND)).toBe(true);
    const andClauses = where.AND as Array<{ OR: unknown[] }>;
    expect(andClauses).toHaveLength(1);
    expect(Array.isArray(andClauses[0].OR)).toBe(true);
    expect(andClauses[0].OR.length).toBeGreaterThan(0);
  });

  it("strips internalStatusNotes from response when caller is not admin", async () => {
    vi.mocked(findListings).mockResolvedValue({
      total: 1,
      items: [
        {
          id: "p1",
          title: "Sample",
          description: "Desc",
          suburb: "Northside",
          addressLine: "1 Main St",
          propertyType: "house",
          price: 700000,
          bedrooms: 3,
          bathrooms: 2,
          listingStatus: "active",
          internalStatusNotes: "Confidential",
          keywords: ["sample"],
          createdAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-01T00:00:00.000Z"),
          agentId: "a1",
          agent: {
            id: "a1",
            name: "Agent",
            email: "a@broker.test",
            phone: null
          }
        }
      ]
    });

    const result = await searchListings(
      {
        page: 1,
        pageSize: 10,
        sortBy: "createdAt",
        sortOrder: "desc"
      },
      false
    );

    expect(result.data[0].internalStatusNotes).toBeUndefined();
    expect(result.is_admin).toBe(false);
  });
});
