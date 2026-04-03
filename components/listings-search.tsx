"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Bath,
  BedDouble,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Home,
  MapPin,
  Search,
  Shield,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import type { ListingsResponse } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { cn, toCurrency } from "@/lib/utils";
import { getPropertyThumbnail } from "@/lib/property-images";

type SortValue =
  | "createdAt-desc"
  | "price-asc"
  | "price-desc"
  | "bedrooms-desc";

type FormState = {
  suburb: string;
  keyword: string;
  price_min: string;
  price_max: string;
  beds: string;
  baths: string;
  property_type: string;
  page_size: string;
  sort_by: string;
  sort_order: string;
};

const EMPTY_FORM: FormState = {
  suburb: "",
  keyword: "",
  price_min: "",
  price_max: "",
  beds: "",
  baths: "",
  property_type: "",
  page_size: "12",
  sort_by: "createdAt",
  sort_order: "desc",
};

const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: "createdAt-desc", label: "Newest First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "bedrooms-desc", label: "Most Bedrooms" },
];

const PRICE_RANGES = [
  { label: "Rs. 50L – Rs. 1Cr", min: "5000000", max: "10000000" },
  { label: "Rs. 1Cr – Rs. 2Cr", min: "10000000", max: "20000000" },
  { label: "Rs. 2Cr – Rs. 5Cr", min: "20000000", max: "50000000" },
];

const LOCATIONS = ["Kathmandu", "Bhaktapur", "Lalitpur", "Pokhara", "Chitwan"];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function pageWindow(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | null)[] = [1];
  if (current > 3) pages.push(null);
  for (
    let p = Math.max(2, current - 1);
    p <= Math.min(total - 1, current + 1);
    p++
  )
    pages.push(p);
  if (current < total - 2) pages.push(null);
  pages.push(total);
  return pages;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1 bg-white/95 text-[#1a1a2e] text-[11px] font-bold px-2 py-1 rounded-lg shadow-sm">
      <Star size={10} className="fill-amber-400 text-amber-400" />
      {rating.toFixed(1)}
    </div>
  );
}

// ─── Skeleton card ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden animate-pulse shadow-sm">
      <div className="h-44 bg-stone-100" />
      <div className="p-3.5 space-y-2.5">
        <div className="flex justify-between">
          <div className="h-4 w-24 bg-stone-100 rounded" />
          <div className="h-4 w-14 bg-stone-100 rounded" />
        </div>
        <div className="h-3 w-20 bg-stone-100 rounded" />
        <div className="h-px bg-stone-50" />
        <div className="flex gap-3">
          <div className="h-3 w-12 bg-stone-100 rounded" />
          <div className="h-3 w-16 bg-stone-100 rounded" />
          <div className="h-3 w-14 bg-stone-100 rounded" />
        </div>
      </div>
    </div>
  );
}

// ─── Sidebar filters ──────────────────────────────────────────────────────────

type SidebarProps = {
  form: FormState;
  loading: boolean;
  onFormChange: (patch: Partial<FormState>) => void;
  onApply: () => void;
  onClear: () => void;
  hasFilters: boolean;
  hideHeader?: boolean;
};

function SidebarFilters({
  form,
  loading,
  onFormChange,
  onApply,
  onClear,
  hasFilters,
  hideHeader,
}: SidebarProps) {
  const [open, setOpen] = useState({
    price: true,
    type: true,
    location: true,
    rooms: true,
  });

  function toggle(key: keyof typeof open) {
    setOpen((s) => ({ ...s, [key]: !s[key] }));
  }

  const CheckIcon = () => (
    <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
      <path
        d="M1 3l2 2 4-4"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  function Checkbox({
    checked,
    onChange,
    label,
  }: {
    checked: boolean;
    onChange: () => void;
    label: string;
  }) {
    return (
      <label className="flex items-center gap-2.5 cursor-pointer group">
        <div
          onClick={onChange}
          className={cn(
            "w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer",
            checked
              ? "bg-[#22a861] border-[#22a861]"
              : "border-stone-300 group-hover:border-[#22a861]",
          )}
        >
          {checked && <CheckIcon />}
        </div>
        <span className="text-xs text-slate-600 group-hover:text-slate-800 leading-snug select-none">
          {label}
        </span>
      </label>
    );
  }

  function SectionHeader({
    icon,
    title,
    openKey,
    hasClear,
    onClearSection,
  }: {
    icon: React.ReactNode;
    title: string;
    openKey: keyof typeof open;
    hasClear: boolean;
    onClearSection: () => void;
  }) {
    return (
      <button
        onClick={() => toggle(openKey)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-xs font-bold text-[#1a1a2e] uppercase tracking-wide">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {hasClear && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                onClearSection();
              }}
              className="w-4 h-4 rounded-full bg-stone-100 flex items-center justify-center hover:bg-stone-200 text-stone-500"
            >
              <X size={9} />
            </div>
          )}
          <ChevronDown
            size={13}
            className={cn(
              "text-stone-400 transition-transform duration-200",
              !open[openKey] && "-rotate-90",
            )}
          />
        </div>
      </button>
    );
  }

  const priceSelected = !!(form.price_min || form.price_max);

  return (
    <aside
      className={cn(
        "shrink-0 bg-white overflow-hidden",
        hideHeader
          ? "w-full"
          : "w-56 lg:w-64 rounded-2xl shadow-sm border border-stone-100 self-start sticky top-[68px]",
      )}
    >
      {/* Sidebar header */}
      {!hideHeader && (
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-stone-100 bg-gradient-to-r from-[#f0faf4] to-white">
          <div className="flex items-center gap-2">
            <div className="w-1 h-[18px] rounded-full bg-[#22a861]" />
            <span className="text-sm font-bold text-[#1a1a2e]">Filters</span>
          </div>
          {hasFilters && (
            <button
              onClick={onClear}
              className="text-xs font-semibold text-[#22a861] hover:text-[#1a8a4e] transition-colors bg-emerald-50 px-2 py-0.5 rounded-full"
            >
              Clear All
            </button>
          )}
        </div>
      )}

      {/* ── Property Price ── */}
      <div className="border-b border-stone-100">
        <SectionHeader
          icon={
            <span className="w-5 h-5 rounded-full border border-stone-200 flex items-center justify-center text-[10px] text-slate-500">
              $
            </span>
          }
          title="Property Price"
          openKey="price"
          hasClear={priceSelected}
          onClearSection={() => onFormChange({ price_min: "", price_max: "" })}
        />
        {open.price && (
          <div className="px-4 pb-4 space-y-2.5">
            {PRICE_RANGES.map((r) => {
              const checked =
                form.price_min === r.min && form.price_max === r.max;
              return (
                <Checkbox
                  key={r.label}
                  checked={checked}
                  onChange={() =>
                    onFormChange(
                      checked
                        ? { price_min: "", price_max: "" }
                        : { price_min: r.min, price_max: r.max },
                    )
                  }
                  label={r.label}
                />
              );
            })}
            {/* Range track */}
            <div className="pt-1">
              <div className="flex justify-between text-[10px] text-slate-400 font-medium mb-2">
                <span>
                  Rs.{" "}
                  {form.price_min
                    ? (Number(form.price_min) / 100000).toFixed(0) + "L"
                    : "50L"}
                </span>
                <span>
                  Rs.{" "}
                  {form.price_max
                    ? (Number(form.price_max) / 10000000).toFixed(0) + "Cr"
                    : "5Cr"}
                </span>
              </div>
              <div className="relative h-1.5 bg-stone-100 rounded-full mx-1">
                <div
                  className="absolute h-1.5 rounded-full bg-[#22a861]"
                  style={{
                    left: priceSelected
                      ? `${Math.max(0, (Number(form.price_min || 0) / 50000000) * 100)}%`
                      : "0%",
                    right: priceSelected
                      ? `${Math.max(0, 100 - (Number(form.price_max || 50000000) / 50000000) * 100)}%`
                      : "0%",
                  }}
                />
                <div
                  className="absolute w-3 h-3 rounded-full border-2 border-white shadow-md top-1/2 -translate-y-1/2 -translate-x-1/2 bg-[#22a861]"
                  style={{
                    left: priceSelected
                      ? `${(Number(form.price_min || 0) / 50000000) * 100}%`
                      : "0%",
                  }}
                />
                <div
                  className="absolute w-3 h-3 rounded-full border-2 border-white shadow-md top-1/2 -translate-y-1/2 translate-x-1/2 bg-[#22a861]"
                  style={{
                    right: priceSelected
                      ? `${100 - (Number(form.price_max || 50000000) / 50000000) * 100}%`
                      : "0%",
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Property Type ── */}
      <div className="border-b border-stone-100">
        <SectionHeader
          icon={<Building2 size={13} className="text-stone-400" />}
          title="Property Type"
          openKey="type"
          hasClear={!!form.property_type}
          onClearSection={() => onFormChange({ property_type: "" })}
        />
        {open.type && (
          <div className="px-4 pb-4 space-y-2.5">
            {[
              { value: "house", label: "Single Family House" },
              { value: "apartment", label: "Apartment" },
              { value: "townhouse", label: "Condominium" },
            ].map((opt) => (
              <Checkbox
                key={opt.value}
                checked={form.property_type === opt.value}
                onChange={() =>
                  onFormChange({
                    property_type:
                      form.property_type === opt.value ? "" : opt.value,
                  })
                }
                label={opt.label}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Property Location ── */}
      <div className="border-b border-stone-100">
        <SectionHeader
          icon={<MapPin size={13} className="text-stone-400" />}
          title="Property Location"
          openKey="location"
          hasClear={!!form.suburb}
          onClearSection={() => onFormChange({ suburb: "" })}
        />
        {open.location && (
          <div className="px-4 pb-4 space-y-2.5">
            {LOCATIONS.map((loc) => (
              <Checkbox
                key={loc}
                checked={form.suburb === loc}
                onChange={() =>
                  onFormChange({ suburb: form.suburb === loc ? "" : loc })
                }
                label={loc}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Property Rooms ── */}
      <div>
        <SectionHeader
          icon={<BedDouble size={13} className="text-stone-400" />}
          title="Property Rooms"
          openKey="rooms"
          hasClear={!!(form.beds || form.baths)}
          onClearSection={() => onFormChange({ beds: "", baths: "" })}
        />
        {open.rooms && (
          <div className="px-4 pb-4 space-y-3">
            {/* Bedrooms toggle buttons */}
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Bedrooms
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["1", "2", "3", "4"].map((n) => (
                  <button
                    key={n}
                    onClick={() =>
                      onFormChange({ beds: form.beds === n ? "" : n })
                    }
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all",
                      form.beds === n
                        ? "bg-[#22a861] border-[#22a861] text-white"
                        : "bg-white border-stone-200 text-slate-600 hover:border-[#22a861] hover:text-[#22a861]",
                    )}
                  >
                    {n} {n === "1" ? "Bedroom" : "Bedrooms"}
                  </button>
                ))}
              </div>
            </div>

            {/* Bathrooms toggle buttons */}
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Bathrooms
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["1", "2", "3"].map((n) => (
                  <button
                    key={n}
                    onClick={() =>
                      onFormChange({ baths: form.baths === n ? "" : n })
                    }
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all",
                      form.baths === n
                        ? "bg-[#22a861] border-[#22a861] text-white"
                        : "bg-white border-stone-200 text-slate-600 hover:border-[#22a861] hover:text-[#22a861]",
                    )}
                  >
                    {n} {n === "1" ? "Bath" : "Baths"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Apply button — always visible ── */}
      <div className="px-4 py-4 border-t border-stone-100">
        <button
          onClick={onApply}
          disabled={loading}
          className="w-full h-11 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50 shadow-md hover:shadow-lg active:scale-[0.98] bg-gradient-to-br from-[#22a861] to-[#1a8a4e]"
        >
          {loading ? "Searching..." : "Apply Filters"}
        </button>
      </div>
    </aside>
  );
}

// Pure function — derives a deterministic display rating from a listing id.
// Kept outside the component so it's never re-created on re-render.
function getRating(id: string): number {
  const hash = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return parseFloat((4.2 + (hash % 8) * 0.1).toFixed(1));
}

// ─── Main component ───────────────────────────────────────────────────────────

export function ListingsSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const didAutoSearch = useRef(false);

  const [form, setForm] = useState<FormState>(() => ({
    suburb: searchParams.get("suburb") ?? "",
    keyword: searchParams.get("keyword") ?? "",
    price_min: searchParams.get("price_min") ?? "",
    price_max: searchParams.get("price_max") ?? "",
    beds: searchParams.get("beds") ?? "",
    baths: searchParams.get("baths") ?? "",
    property_type: searchParams.get("property_type") ?? "",
    page_size: "12",
    sort_by: searchParams.get("sort_by") ?? "createdAt",
    sort_order: searchParams.get("sort_order") ?? "desc",
  }));

  // Keep a ref in sync so pagination callbacks always read the latest form
  const formRef = useRef<FormState>(form);
  useEffect(() => {
    formRef.current = form;
  }, [form]);

  const [headerKeyword, setHeaderKeyword] = useState(
    searchParams.get("keyword") ?? "",
  );
  const [payload, setPayload] = useState<ListingsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function patchForm(patch: Partial<FormState>) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  const runSearch = useCallback(
    async (nextPage = 1, overrideForm: FormState = formRef.current) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries(overrideForm)) {
          if (v.trim()) params.set(k, v.trim());
        }
        params.set("page", String(nextPage));
        const res = await fetch("/api/listings?" + params.toString());
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        setPayload((await res.json()) as ListingsResponse);
        router.replace(pathname + "?" + params.toString());
      } catch {
        setError("Failed to load listings. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [router, pathname],
  );

  useEffect(() => {
    if (didAutoSearch.current) return;
    didAutoSearch.current = true;
    const filterKeys = [
      "suburb",
      "keyword",
      "price_min",
      "price_max",
      "beds",
      "baths",
      "property_type",
    ];
    const savedPage = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
    if (filterKeys.some((k) => searchParams.get(k))) {
      runSearch(savedPage);
    } else {
      runSearch(1, EMPTY_FORM);
    }
    // Intentional empty-deps: this fires exactly once on mount to hydrate results
    // from any URL params. The didAutoSearch guard prevents duplicate calls.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function clearFilters() {
    const reset = { ...EMPTY_FORM };
    setForm(reset);
    setHeaderKeyword("");
    router.replace(pathname);
    runSearch(1, reset);
  }

  function handleHeaderSearch() {
    const updated = { ...form, keyword: headerKeyword };
    setForm(updated);
    runSearch(1, updated);
  }

  function handleSortChange(value: SortValue) {
    const [sort_by, sort_order] = value.split("-") as [string, string];
    const updated = { ...form, sort_by, sort_order };
    setForm(updated);
    runSearch(1, updated);
  }

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const currentPage = payload?.pagination.page ?? 1;
  const totalPages = payload?.pagination.totalPages ?? 1;
  const currentSort = `${form.sort_by}-${form.sort_order}` as SortValue;

  const hasFilters = Object.entries(form).some(
    ([k, v]) => !["page_size", "sort_by", "sort_order"].includes(k) && v.trim(),
  );

  return (
    <div className="min-h-screen bg-[#f4f2ed]">
      {/* ── Navigation Header ──────────────────────────────────────────────── */}
      <header className="bg-white border-b border-stone-100 shadow-sm sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-[60px] flex items-center gap-4 sm:gap-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shadow-sm shrink-0 bg-gradient-to-br from-[#22a861] to-[#1a8a4e]">
              <Home size={15} color="white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-black text-[#1a1a2e] tracking-tight text-[15px]">
                BrokerHub
              </span>
              <span className="hidden lg:block text-[9px] text-[#22a861] font-bold uppercase tracking-widest mt-0.5">
                Nepal&apos;s Property Hub
              </span>
            </div>
          </Link>

          {/* Keyword search */}
          <div className="ml-auto flex items-center gap-2.5">
            <div className="relative hidden sm:block">
              <Search
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none"
              />
              <input
                className="h-9 w-48 lg:w-64 pl-8 pr-3 rounded-xl text-sm border border-stone-200 bg-stone-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all placeholder:text-slate-400"
                placeholder="Search properties..."
                value={headerKeyword}
                onChange={(e) => setHeaderKeyword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleHeaderSearch()}
              />
            </div>
            {payload?.is_admin && (
              <Badge variant="success" className="flex gap-1 text-[10px]">
                <Shield size={10} /> Admin
              </Badge>
            )}
          </div>
        </div>
      </header>

      {/* ── Hero banner ────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-[#14291c] via-[#1d3d28] to-[#14291c] py-7 px-4 sm:px-6">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Find Your Dream Property in Nepal
            </h1>
            <p className="text-emerald-300 text-sm mt-1 font-medium">
              Verified listings across Kathmandu Valley &amp; beyond
            </p>
          </div>
          <div className="flex items-center gap-5">
            <div className="text-center">
              <div className="text-2xl font-black text-white">18+</div>
              <div className="text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                Listings
              </div>
            </div>
            <div className="w-px h-9 bg-white/10" />
            <div className="text-center">
              <div className="text-2xl font-black text-white">5</div>
              <div className="text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                Cities
              </div>
            </div>
            <div className="w-px h-9 bg-white/10" />
            <div className="text-center">
              <div className="text-2xl font-black text-white">2</div>
              <div className="text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                Agents
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Page body ───────────────────────────────────────────────────────── */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-5 flex gap-5 items-start">
        {/* ── Left sidebar (desktop) ───────────────────────────────────── */}
        <div className="hidden md:block">
          <SidebarFilters
            form={form}
            loading={loading}
            onFormChange={patchForm}
            onApply={() => runSearch(1)}
            onClear={clearFilters}
            hasFilters={hasFilters}
          />
        </div>

        {/* ── Mobile filter drawer ─────────────────────────────────────── */}
        {mobileFilterOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/40 z-40 md:hidden"
              onClick={() => setMobileFilterOpen(false)}
            />
            {/* Drawer sliding up from bottom */}
            <div className="fixed inset-x-0 bottom-0 z-50 md:hidden flex flex-col max-h-[85dvh]">
              <div className="bg-white rounded-t-3xl overflow-hidden flex flex-col max-h-[85dvh]">
                {/* Drag handle + header */}
                <div className="flex items-center justify-between px-4 py-3.5 border-b border-stone-100 bg-gradient-to-r from-[#f0faf4] to-white">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-[18px] rounded-full bg-[#22a861]" />
                    <span className="text-sm font-bold text-[#1a1a2e]">
                      Filters
                    </span>
                  </div>
                  <button
                    onClick={() => setMobileFilterOpen(false)}
                    className="w-7 h-7 rounded-full bg-stone-100 flex items-center justify-center text-slate-500 hover:bg-stone-200 transition-colors"
                  >
                    <X size={13} />
                  </button>
                </div>
                {/* Scrollable filter content */}
                <div className="overflow-y-auto flex-1">
                  <SidebarFilters
                    form={form}
                    loading={loading}
                    onFormChange={patchForm}
                    onApply={() => {
                      runSearch(1);
                      setMobileFilterOpen(false);
                    }}
                    onClear={() => {
                      clearFilters();
                      setMobileFilterOpen(false);
                    }}
                    hasFilters={hasFilters}
                    hideHeader
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* ── Main content ────────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          {/* Results bar */}
          <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
            <div>
              <h2 className="text-[13px] font-extrabold text-[#1a1a2e]">
                {loading
                  ? "Searching…"
                  : hasFilters
                    ? "Filtered Results"
                    : "All Properties"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {loading ? (
                  <span className="text-slate-400">Loading...</span>
                ) : payload ? (
                  <>
                    <span className="font-bold text-[#22a861]">
                      {payload.pagination.total}
                    </span>{" "}
                    {payload.pagination.total === 1 ? "property" : "properties"}{" "}
                    available
                    {hasFilters && " · filtered"}
                  </>
                ) : (
                  "Browse all available properties"
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 ml-auto shrink-0">
              {/* Location pill */}
              <div className="hidden sm:flex items-center gap-1.5 px-3 h-8 rounded-lg border border-stone-200 bg-white text-xs font-medium text-slate-700 cursor-default select-none">
                <MapPin size={12} className="text-[#22a861]" />
                <span>{form.suburb || "All Locations"}</span>
                <ChevronDown size={11} className="text-stone-400 ml-0.5" />
              </div>
              {/* Filter button (mobile) */}
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="md:hidden flex items-center gap-1.5 h-8 px-3 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-slate-700 hover:bg-stone-50 active:bg-stone-100"
              >
                <SlidersHorizontal size={12} /> Filters
                {hasFilters && (
                  <span className="w-4 h-4 rounded-full text-[9px] font-bold text-white flex items-center justify-center bg-[#22a861]">
                    !
                  </span>
                )}
              </button>
              {/* Sort selector */}
              <div className="flex items-center gap-1.5 px-3 h-8 rounded-lg border border-stone-200 bg-white text-xs text-slate-700">
                <SlidersHorizontal
                  size={12}
                  className="text-stone-400 shrink-0"
                />
                <select
                  value={currentSort}
                  onChange={(e) =>
                    handleSortChange(e.target.value as SortValue)
                  }
                  className="appearance-none bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ── Content states ──────────────────────────────────────────── */}
          {error ? (
            <div className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-2xl">
              <X size={32} className="text-red-300 mb-3" />
              <p className="text-sm font-semibold text-red-500">{error}</p>
              <button
                onClick={() => runSearch(1)}
                className="mt-3 text-sm font-semibold hover:underline text-[#22a861]"
              >
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : !payload || payload.data.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-2xl">
              <div className="text-5xl mb-4">&#127968;</div>
              <h3 className="text-base font-bold text-[#1a1a2e]">
                No properties found
              </h3>
              <p className="text-sm text-slate-500 mt-1.5 max-w-xs leading-relaxed">
                Try adjusting your filters or broadening your search criteria.
              </p>
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-4 text-sm font-semibold flex items-center gap-1 transition-colors text-[#22a861]"
                >
                  <X size={13} /> Clear all filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* ── Property card grid ──────────────────────────────── */}
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {payload.data.map((listing) => {
                  const rating = getRating(listing.id);
                  return (
                    <Link
                      key={listing.id}
                      href={`/listings/${listing.id}`}
                      className="group block"
                    >
                      <div className="bg-white rounded-2xl overflow-hidden hover:shadow-[0_16px_48px_rgba(0,0,0,0.13)] hover:-translate-y-1.5 transition-all duration-300 shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
                        {/* Image */}
                        <div className="relative h-48 overflow-hidden bg-stone-100">
                          <img
                            src={getPropertyThumbnail(
                              listing.propertyType,
                              listing.id,
                            )}
                            alt={listing.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          {/* Gradient overlay */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
                          {/* Property type chip — top left */}
                          <div className="absolute top-2.5 left-2.5">
                            <span className="inline-flex items-center gap-1 bg-white/95 text-[#1a1a2e] text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm capitalize">
                              <Building2 size={9} className="text-[#22a861]" />
                              {listing.propertyType}
                            </span>
                          </div>
                          {/* Star badge — top right */}
                          <div className="absolute top-2.5 right-2.5">
                            <StarRating rating={rating} />
                          </div>
                          {/* Price + location — bottom over gradient */}
                          <div className="absolute bottom-0 left-0 right-0 px-3 pb-3">
                            <div className="text-[15px] font-black text-white drop-shadow-sm">
                              {toCurrency(listing.price)}
                            </div>
                            <div className="flex items-center gap-1 mt-0.5">
                              <MapPin
                                size={9}
                                className="text-emerald-300 shrink-0"
                              />
                              <span className="text-white/85 text-[10px] font-semibold truncate">
                                {listing.suburb}
                              </span>
                            </div>
                          </div>
                          {/* Sold / Pending overlay */}
                          {listing.listingStatus !== "active" && (
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                              <span
                                className={`text-white text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wide ${listing.listingStatus === "sold" ? "bg-red-500" : "bg-amber-500"}`}
                              >
                                {listing.listingStatus}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Card content */}
                        <div className="p-3.5">
                          <div className="text-[13px] font-bold text-[#1a1a2e] leading-snug line-clamp-1 mb-0.5">
                            {listing.title}
                          </div>
                          <div className="text-[11px] text-slate-400 font-medium truncate">
                            {listing.addressLine}
                          </div>

                          {/* Divider */}
                          <div className="h-px bg-stone-100 my-2.5" />

                          {/* Specs */}
                          <div className="flex items-center gap-2 text-[11px] font-semibold">
                            <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 rounded-lg px-2 py-0.5">
                              <BedDouble size={10} />
                              {listing.bedrooms}
                            </span>
                            <span className="flex items-center gap-1 bg-sky-50 text-sky-700 rounded-lg px-2 py-0.5">
                              <Bath size={10} />
                              {listing.bathrooms}
                            </span>
                            <span className="ml-auto text-[10px] text-slate-400 capitalize font-medium">
                              {listing.propertyType}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* ── Pagination ───────────────────────────────────────── */}
              {payload && payload.pagination.total > 0 && (
                <div className="flex items-center justify-center gap-1.5 mt-8 flex-wrap">
                  <button
                    onClick={() => runSearch(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="flex items-center gap-1.5 h-9 px-4 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-slate-600 hover:bg-stone-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    <ChevronLeft size={14} /> Previous
                  </button>
                  <div className="flex items-center gap-1">
                    {pageWindow(currentPage, totalPages).map((p, i) =>
                      p === null ? (
                        <span
                          key={"gap-" + i}
                          className="w-9 text-center text-slate-400 text-sm"
                        >
                          &hellip;
                        </span>
                      ) : (
                        <button
                          key={p}
                          onClick={() => runSearch(p)}
                          className={cn(
                            "w-9 h-9 rounded-xl border text-sm font-bold transition-all shadow-sm",
                            p === currentPage
                              ? "text-white shadow-md bg-[#22a861] border-[#22a861]"
                              : "border-stone-200 bg-white text-slate-600 hover:bg-stone-50",
                          )}
                        >
                          {p}
                        </button>
                      ),
                    )}
                  </div>
                  <button
                    onClick={() => runSearch(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="flex items-center gap-1.5 h-9 px-4 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-slate-600 hover:bg-stone-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
