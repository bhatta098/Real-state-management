import type { Prisma } from "@prisma/client";
import type { ListingDetailResponse, ListingFilters, ListingListItem, ListingStatus, ListingsResponse, SortBy, SortOrder } from "@/lib/types";
import { findListingById, findListings, type PropertyRow } from "@/lib/listings-repository";

const ALLOWED_SORT_BY: readonly string[] = ["price", "createdAt", "bedrooms", "bathrooms"];
const ALLOWED_SORT_ORDER: readonly string[] = ["asc", "desc"];

export class FilterValidationError extends Error {
  // route handler distinguish validation errors from unexpected ones
  readonly code = "FILTER_VALIDATION_ERROR" as const;

  constructor(message: string) {
    super(message);
    this.name = "FilterValidationError";
  }
}

export function parseFilters(searchParams: URLSearchParams): ListingFilters {
  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
  // cap page_size at 50 to avoid accidental full-table dumps
  // TODO: might want to expose separate "export" endpoint without this cap later
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("page_size") ?? 10) || 10));

  const priceMin = toNumber(searchParams.get("price_min"));
  const priceMax = toNumber(searchParams.get("price_max"));
  const beds = toNumber(searchParams.get("beds"));
  const baths = toNumber(searchParams.get("baths"));

  if (priceMin !== undefined && priceMin < 0) throw new FilterValidationError("price_min must be >= 0");
  if (priceMax !== undefined && priceMax < 0) throw new FilterValidationError("price_max must be >= 0");
  if (priceMin !== undefined && priceMax !== undefined && priceMin > priceMax) {
    throw new FilterValidationError("price_min must be <= price_max");
  }
  if (beds !== undefined && beds < 0) throw new FilterValidationError("beds must be >= 0");
  if (baths !== undefined && baths < 0) throw new FilterValidationError("baths must be >= 0");

  const rawSortBy = searchParams.get("sort_by") ?? "createdAt";
  const rawSortOrder = searchParams.get("sort_order") ?? "desc";
  const sortBy = (ALLOWED_SORT_BY.includes(rawSortBy) ? rawSortBy : "createdAt") as SortBy;
  const sortOrder = (ALLOWED_SORT_ORDER.includes(rawSortOrder) ? rawSortOrder : "desc") as SortOrder;

  return {
    suburb: searchParams.get("suburb") ?? undefined,
    priceMin,
    priceMax,
    beds,
    baths,
    propertyType: searchParams.get("property_type") ?? undefined,
    keyword: searchParams.get("keyword") ?? undefined,
    sortBy,
    sortOrder,
    page,
    pageSize
  };
}

function toNumber(value: string | null): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function buildWhere(filters: ListingFilters): Prisma.PropertyWhereInput {
  // only show active listings in public search
  const where: Prisma.PropertyWhereInput = {
    listingStatus: "active"
  };

  if (filters.suburb) {
    where.suburb = { equals: filters.suburb, mode: "insensitive" };
  }

  if (filters.propertyType) {
    where.propertyType = { equals: filters.propertyType, mode: "insensitive" };
  }

  if (filters.beds !== undefined) {
    where.bedrooms = { gte: filters.beds };
  }

  if (filters.baths !== undefined) {
    where.bathrooms = { gte: filters.baths };
  }

  if (filters.priceMin !== undefined || filters.priceMax !== undefined) {
    where.price = {
      gte: filters.priceMin,
      lte: filters.priceMax
    };
  }

  if (filters.keyword) {
    // split into individual words so "mountain view" matches both separately
    const words = filters.keyword.trim().split(/\s+/).filter(Boolean);
    where.AND = words.map((word) => ({
      OR: [
        { title:       { contains: word, mode: "insensitive" } },
        { description: { contains: word, mode: "insensitive" } },
        { suburb:      { contains: word, mode: "insensitive" } },
        { addressLine: { contains: word, mode: "insensitive" } },
        { keywords:    { has: word.toLowerCase() } },
      ],
    }));
  }

  return where;
}

// Shared mapper — properly typed against the exported PropertyRow.
function toListingItem(raw: PropertyRow, isAdmin: boolean): ListingListItem;
function toListingItem(raw: PropertyRow | null, isAdmin: boolean): ListingListItem | null;
function toListingItem(raw: PropertyRow | null, isAdmin: boolean): ListingListItem | null {
  if (!raw) return null;

  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    suburb: raw.suburb,
    addressLine: raw.addressLine,
    propertyType: raw.propertyType,
    price: raw.price,
    bedrooms: raw.bedrooms,
    bathrooms: raw.bathrooms,
    listingStatus: raw.listingStatus as ListingStatus,
    createdAt: raw.createdAt.toISOString(),
    agent: raw.agent,
    ...(isAdmin ? { internalStatusNotes: raw.internalStatusNotes } : {})
  };
}

export async function searchListings(filters: ListingFilters, isAdmin: boolean): Promise<ListingsResponse> {
  const where = buildWhere(filters);
  const skip = (filters.page - 1) * filters.pageSize;
  const { items, total } = await findListings(where, skip, filters.pageSize, filters.sortBy, filters.sortOrder);

  return {
    data: items.map((item) => toListingItem(item, isAdmin)),
    pagination: {
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / filters.pageSize))
    },
    is_admin: isAdmin
  };
}

export async function getListingById(id: string, isAdmin: boolean): Promise<ListingDetailResponse | null> {
  const property = await findListingById(id);
  const item = toListingItem(property, isAdmin);
  if (!item) return null;
  return { data: item, is_admin: isAdmin };
}
