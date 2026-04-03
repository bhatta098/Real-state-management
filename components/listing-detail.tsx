"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  Shield,
  Star,
} from "lucide-react";
import type { ListingDetailResponse, ListingListItem } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { toCurrency } from "@/lib/utils";
import { getAgentAvatar, getPropertyGallery, getPropertyGalleryThumbs, GALLERY_LABELS } from "@/lib/property-images";

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonDetail() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-8 w-32 bg-stone-100 rounded-xl" />
      <div className="h-[280px] sm:h-[380px] lg:h-[440px] bg-stone-100 rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 h-52 bg-stone-100 rounded-2xl" />
        <div className="h-52 bg-stone-100 rounded-2xl" />
      </div>
    </div>
  );
}

// ─── Star rating display ──────────────────────────────────────────────────────

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.5;
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          className={
            i < full
              ? "fill-amber-400 text-amber-400"
              : i === full && hasHalf
              ? "fill-amber-200 text-amber-300"
              : "fill-stone-200 text-stone-200"
          }
        />
      ))}
      <span className="text-sm font-bold text-[#1a1a2e] ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

// ─── Spec pill ────────────────────────────────────────────────────────────────

function SpecPill({ icon, value, label }: { icon: React.ReactNode; value: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-3 bg-white border border-stone-100 rounded-xl p-3 shadow-sm hover:shadow-md transition-shadow">
      <div className="w-9 h-9 rounded-xl bg-stone-50 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <div className="text-base font-extrabold text-[#1a1a2e]">{value}</div>
        <div className="text-[11px] text-slate-400 font-medium">{label}</div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function ListingDetail({ id }: { id: string }) {
  const [listing, setListing] = useState<ListingListItem | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const [imgIdx,  setImgIdx]  = useState(0);

  const rating = parseFloat(
    (4.2 + (id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 8) * 0.1).toFixed(1),
  );

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/listings/${id}`, { signal: controller.signal })
      .then((r) => { if (!r.ok) throw new Error(`${r.status}`); return r.json(); })
      .then((d: ListingDetailResponse) => { setListing(d.data); setIsAdmin(d.is_admin); })
      .catch((err: unknown) => {
        if ((err as { name?: string }).name !== "AbortError") {
          setError("Listing not found.");
        }
      });

    return () => controller.abort();
  }, [id]);

  if (error)
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-4xl mb-4">&#127968;</div>
        <p className="text-base font-bold text-[#1a1a2e]">{error}</p>
        <Link href="/" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold transition-colors" style={{ color: "#22a861" }}>
          <ArrowLeft size={14} /> Back to listings
        </Link>
      </div>
    );

  if (!listing) return <SkeletonDetail />;

  const shortId    = id.slice(0, 8);
  const typeLabel  = listing.propertyType.charAt(0).toUpperCase() + listing.propertyType.slice(1);
  const vendorReserve = toCurrency(Math.round((listing.price * 0.95) / 1000) * 1000);

  const gallery       = getPropertyGallery(listing.propertyType, listing.id);
  const galleryThumbs = getPropertyGalleryThumbs(listing.propertyType, listing.id);

  return (
    <div className="space-y-5">

      {/* Back + breadcrumb */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#22a861] transition-colors bg-white rounded-xl px-3 py-1.5 border border-stone-200 shadow-sm hover:border-emerald-200 hover:shadow-md"
        >
          <ArrowLeft size={13} /> Back
        </Link>
        <span className="text-stone-300">/</span>
        <span className="text-xs text-slate-400 truncate font-medium">{listing.title}</span>
      </div>

      {/* ── Image gallery ──────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
        {/* Main image */}
        <div className="relative h-[280px] sm:h-[380px] lg:h-[440px] bg-stone-100">
          <img
            src={gallery[imgIdx]}
            alt={`${listing.title} — ${GALLERY_LABELS[imgIdx]}`}
            className="w-full h-full object-cover"
          />
          {/* Top overlays */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-white/95 text-[#1a1a2e] text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
              <Building2 size={11} style={{ color: "#22a861" }} />
              {typeLabel}
            </span>
            <span
              className="text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm"
              style={{
                background:
                  listing.listingStatus === "active"
                    ? "#22a861"
                    : listing.listingStatus === "sold"
                    ? "#ef4444"
                    : "#f59e0b",
              }}
            >
              {listing.listingStatus === "active" ? "Active" : listing.listingStatus === "sold" ? "Sold" : "Pending"}
            </span>
          </div>
          {/* Star rating badge */}
          <div className="absolute top-4 right-4 flex items-center gap-1 bg-white/95 text-[#1a1a2e] text-xs font-bold px-2.5 py-1.5 rounded-full shadow-sm">
            <Star size={12} className="fill-amber-400 text-amber-400" />
            {rating.toFixed(1)}
          </div>
          {/* Location badge */}
          <div className="absolute bottom-4 left-4">
            <span className="inline-flex items-center gap-1.5 bg-white/92 text-[#1a1a2e] text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm">
              <MapPin size={11} style={{ color: "#22a861" }} />
              {listing.addressLine}, {listing.suburb}
            </span>
          </div>
          {/* Carousel arrows */}
          <button
            onClick={() => setImgIdx((i) => (i - 1 + gallery.length) % gallery.length)}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/25 hover:bg-black/45 backdrop-blur-sm flex items-center justify-center text-white transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => setImgIdx((i) => (i + 1) % gallery.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/25 hover:bg-black/45 backdrop-blur-sm flex items-center justify-center text-white transition-colors"
          >
            <ChevronRight size={20} />
          </button>
          {/* Dot indicators */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
            {gallery.map((_, i) => (
              <button
                key={i}
                onClick={() => setImgIdx(i)}
                className="w-2 h-2 rounded-full transition-colors"
                style={{ background: i === imgIdx ? "white" : "rgba(255,255,255,0.4)" }}
              />
            ))}
          </div>
        </div>
        {/* Thumbnails strip */}
        <div className="flex gap-2 p-3.5 bg-stone-50 border-t border-stone-100 overflow-x-auto">
          {galleryThumbs.map((thumb, i) => (
            <button
              key={i}
              onClick={() => setImgIdx(i)}
              className="relative w-20 h-14 shrink-0 rounded-xl overflow-hidden border-2 transition-all"
              style={{ borderColor: i === imgIdx ? "#22a861" : "transparent", opacity: i === imgIdx ? 1 : 0.5 }}
            >
              <img src={thumb} alt={GALLERY_LABELS[i]} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* ── Price + address card ────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-5 sm:p-6" style={{ borderTop: "3px solid #22a861" }}>
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <div className="text-2xl sm:text-3xl font-black text-[#1a1a2e] tracking-tight">
              {toCurrency(listing.price)}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5 text-slate-500 text-sm">
              <MapPin size={13} style={{ color: "#22a861" }} className="shrink-0" />
              {listing.addressLine}, {listing.suburb}
            </div>
            <div className="mt-2">
              <StarRating rating={rating} />
            </div>
          </div>
          <span
            className="text-sm font-bold text-white px-4 py-1.5 rounded-full capitalize shadow-sm"
            style={{
              background:
                listing.listingStatus === "active"
                  ? "#22a861"
                  : listing.listingStatus === "sold"
                  ? "#ef4444"
                  : "#f59e0b",
            }}
          >
            {listing.listingStatus}
          </span>
        </div>

        {/* Specs grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-stone-100">
          <SpecPill
            icon={<BedDouble size={16} className="text-emerald-600" />}
            value={listing.bedrooms}
            label="Bedrooms"
          />
          <SpecPill
            icon={<Bath size={16} className="text-sky-500" />}
            value={listing.bathrooms}
            label="Bathrooms"
          />
          <SpecPill
            icon={<MapPin size={16} className="text-rose-500" />}
            value={listing.suburb}
            label="Location"
          />
          <SpecPill
            icon={<Building2 size={16} className="text-amber-500" />}
            value={<span className="capitalize">{listing.propertyType}</span>}
            label="Property Type"
          />
        </div>
      </div>

      {/* ── Description + Admin | Agent columns ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left: description + admin */}
        <div className="lg:col-span-2 space-y-5">

          {/* Description */}
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1 h-4 rounded-full bg-[#22a861]" />
              <h2 className="text-sm font-bold text-[#1a1a2e] uppercase tracking-wider">Property Description</h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{listing.description}</p>
          </div>

          {/* Admin section */}
          {isAdmin && (
            <div className="bg-amber-50 rounded-2xl border border-amber-200 shadow-sm p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center">
                  <Shield size={13} className="text-amber-700" />
                </div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-amber-700">
                  Admin Only
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 mb-1">
                    Internal ID
                  </div>
                  <div className="text-sm text-amber-900 font-mono bg-amber-100/60 rounded-lg px-3 py-2">
                    {shortId}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 mb-1">
                    Vendor Reserve
                  </div>
                  <div className="text-sm text-amber-900 font-mono bg-amber-100/60 rounded-lg px-3 py-2">
                    {vendorReserve}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 mb-1">
                    Listing Status
                  </div>
                  <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full capitalize">
                    {listing.listingStatus}
                  </span>
                </div>
                {listing.internalStatusNotes && (
                  <div className="col-span-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 mb-1">
                      Internal Notes
                    </div>
                    <div className="text-sm text-amber-900 bg-amber-100/60 rounded-lg px-3 py-2.5 leading-relaxed">
                      {listing.internalStatusNotes}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: agent card */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-4 rounded-full bg-[#22a861]" />
              <h2 className="text-sm font-bold text-[#1a1a2e] uppercase tracking-wider">Listed By</h2>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src={getAgentAvatar(listing.agent.id)}
                alt={listing.agent.name}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-stone-100 shrink-0"
              />
              <div>
                <div className="font-bold text-[#1a1a2e] text-sm">{listing.agent.name}</div>
                <div className="text-xs text-slate-400 mt-0.5 font-medium">Licensed Real Estate Agent</div>
                <div className="flex items-center gap-1 mt-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={10} className={i < 4 ? "fill-amber-400 text-amber-400" : "fill-stone-200 text-stone-200"} />
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {listing.agent.phone && (
                <a
                  href={`tel:${listing.agent.phone}`}
                  className="flex items-center gap-2 text-sm font-semibold transition-colors"
                  style={{ color: "#22a861" }}
                >
                  <Phone size={13} className="shrink-0" />
                  {listing.agent.phone}
                </a>
              )}
              <a href={`mailto:${listing.agent.email}`} className="block">
                <button
                  className="w-full h-9 rounded-xl border text-sm font-semibold text-[#22a861] bg-emerald-50 hover:bg-emerald-100 transition-colors border-emerald-100"
                >
                  Email Agent
                </button>
              </a>
              <button
                className="w-full h-10 rounded-xl text-sm font-bold text-white transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
                style={{ background: "linear-gradient(135deg, #22a861 0%, #1a8a4e 100%)" }}
              >
                Book a Viewing
              </button>
            </div>
          </div>

          {/* Property ID card */}
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1 h-4 rounded-full bg-[#22a861]" />
              <h2 className="text-sm font-bold text-[#1a1a2e] uppercase tracking-wider">Property Info</h2>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Property ID</span>
                <span className="text-[#1a1a2e] font-mono text-xs font-bold">{shortId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Type</span>
                <span className="font-semibold text-[#1a1a2e]">{typeLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Suburb</span>
                <span className="font-semibold text-[#1a1a2e]">{listing.suburb}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Status</span>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full capitalize text-white"
                  style={{
                    background:
                      listing.listingStatus === "active"
                        ? "#22a861"
                        : listing.listingStatus === "sold"
                        ? "#ef4444"
                        : "#f59e0b",
                  }}
                >
                  {listing.listingStatus}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
