export type SortBy = "price" | "createdAt" | "bedrooms" | "bathrooms";
export type SortOrder = "asc" | "desc";
export type ListingStatus = "active" | "sold" | "pending";

export type ListingFilters = {
  suburb?: string;
  priceMin?: number;
  priceMax?: number;
  beds?: number;
  baths?: number;
  propertyType?: string;
  keyword?: string;
  sortBy: SortBy;
  sortOrder: SortOrder;
  page: number;
  pageSize: number;
};

export type ListingListItem = {
  id: string;
  title: string;
  description: string;
  suburb: string;
  addressLine: string;
  propertyType: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  listingStatus: ListingStatus;
  createdAt: string;
  agent: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  internalStatusNotes?: string | null;
};

export type ListingsResponse = {
  data: ListingListItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  
  is_admin: boolean;
};

export type ListingDetailResponse = {
  data: ListingListItem;
  is_admin: boolean;
};
