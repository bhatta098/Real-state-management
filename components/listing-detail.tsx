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
import {
  getPropertyGallery,
  getPropertyGalleryThumbs,
  GALLERY_LABELS,
} from "@/lib/property-images";

const AVATAR_COLORS = ["#1a8a4e", "#166534", "#0e7490", "#6d28d9", "#b45309"];

function AgentAvatar({ name, id }: { name: string; id: string }) {
  const hash = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const bg = AVATAR_COLORS[hash % AVATAR_COLORS.length];
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  return (
    <div
      className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 text-white font-black text-lg select-none"
      style={{ background: bg }}
    >
      {initials}
    </div>
  );
}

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
      <span className="text-sm font-bold text-[#1a1a2e] ml-1">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

// ─── Spec pill ────────────────────────────────────────────────────────────────

function SpecPill({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: React.ReactNode;
  label: string;
}) {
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
  const [error, setError] = useState<string | null>(null);
  const [imgIdx, setImgIdx] = useState(0);

  const rating = parseFloat(
    (
      4.2 +
      (id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 8) * 0.1
    ).toFixed(1),
  );

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/listings/${id}`, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status}`);
        return r.json();
      })
      .then((d: ListingDetailResponse) => {
        setListing(d.data);
        setIsAdmin(d.is_admin);
      })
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
        <Link
          href="/"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold transition-colors text-[#22a861]"
        >
          <ArrowLeft size={14} /> Back to listings
        </Link>
      </div>
    );

  if (!listing) return <SkeletonDetail />;

  const shortId = id.slice(0, 8);
  const typeLabel =
    listing.propertyType.charAt(0).toUpperCase() +
    listing.propertyType.slice(1);
  const vendorReserve = toCurrency(
    Math.round((listing.price * 0.95) / 1000) * 1000,
  );

  const gallery = getPropertyGallery(listing.propertyType, listing.id);
  const galleryThumbs = getPropertyGalleryThumbs(
    listing.propertyType,
    listing.id,
  );

  return (
    <div className="space-y-5">
      {/* ── Breadcrumb ──────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#22a861] transition-colors bg-white rounded-xl px-3 py-1.5 border border-stone-200 shadow-sm hover:border-emerald-200 hover:shadow-md"
        >
          <ArrowLeft size={13} /> Back
        </Link>
        <span className="text-stone-300">/</span>
        <span className="text-xs text-slate-400 truncate font-medium">
          {listing.title}
        </span>
      </div>

      {/* ── 2-column layout: left content + right sticky sidebar ────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_356px] gap-6 items-start">
        {/* ════════════ LEFT COLUMN ════════════ */}
        <div className="space-y-5 min-w-0">
          {/* Gallery */}
          <div className="bg-white rounded-3xl border border-stone-100 shadow-sm overflow-hidden">
            <div className="relative h-[300px] sm:h-[420px] lg:h-[520px] bg-stone-100">
              <img
                src={gallery[imgIdx]}
                alt={`${listing.title} — ${GALLERY_LABELS[imgIdx]}`}
                className="w-full h-full object-cover"
              />
              {/* Bottom gradient for readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent pointer-events-none" />

              {/* Top-left: type + status chips */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-sm text-[#1a1a2e] text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
                  <Building2 size={11} className="text-[#22a861]" />
                  {typeLabel}
                </span>
                <span
                  className={`text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm ${
                    listing.listingStatus === "active"
                      ? "bg-[#22a861]"
                      : listing.listingStatus === "sold"
                        ? "bg-red-500"
                        : "bg-amber-500"
                  }`}
                >
                  {listing.listingStatus === "active"
                    ? "Active"
                    : listing.listingStatus === "sold"
                      ? "Sold"
                      : "Pending"}
                </span>
              </div>

              <div className="absolute top-4 right-4 flex items-center gap-1 bg-white/95 backdrop-blur-sm text-[#1a1a2e] text-xs font-bold px-2.5 py-1.5 rounded-full shadow-sm">
                <Star size={12} className="fill-amber-400 text-amber-400" />
                {rating.toFixed(1)}
              </div>

              {/* Bottom: title on image (desktop) */}
              <div className="absolute bottom-16 left-5 right-5 hidden sm:block">
                <h1 className="text-white font-black text-2xl leading-snug drop-shadow-lg line-clamp-2">
                  {listing.title}
                </h1>
              </div>

              {/* Location badge */}
              <div className="absolute bottom-5 left-5">
                <span className="inline-flex items-center gap-1.5 bg-black/50 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                  <MapPin size={10} className="text-emerald-400" />
                  {listing.addressLine}, {listing.suburb}
                </span>
              </div>

              {/* Carousel arrows */}
              <button
                onClick={() =>
                  setImgIdx((i) => (i - 1 + gallery.length) % gallery.length)
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 hover:bg-black/55 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-105"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={() => setImgIdx((i) => (i + 1) % gallery.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 hover:bg-black/55 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-105"
              >
                <ChevronRight size={20} />
              </button>

              {/* Image counter */}
              <div className="absolute bottom-5 right-5 bg-black/50 backdrop-blur-sm text-white text-[11px] font-bold px-2.5 py-1 rounded-full select-none">
                {imgIdx + 1} / {gallery.length}
              </div>

              {/* Dot indicators */}
              <div className="absolute bottom-[72px] sm:bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                {gallery.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setImgIdx(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${i === imgIdx ? "w-5 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"}`}
                  />
                ))}
              </div>
            </div>

            {/* Thumbnail strip */}
            <div className="flex gap-2.5 p-4 bg-stone-50/80 border-t border-stone-100 overflow-x-auto">
              {galleryThumbs.map((thumb, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  className="flex flex-col items-center gap-1.5 shrink-0 group"
                >
                  <div
                    className={`w-[72px] h-[52px] rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                      i === imgIdx
                        ? "border-[#22a861] shadow-md shadow-emerald-100 scale-105"
                        : "border-transparent opacity-50 group-hover:opacity-80 group-hover:border-stone-200"
                    }`}
                  >
                    <img
                      src={thumb}
                      alt={GALLERY_LABELS[i]}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span
                    className={`text-[9px] font-bold tracking-wider uppercase ${i === imgIdx ? "text-[#22a861]" : "text-slate-400"}`}
                  >
                    {GALLERY_LABELS[i]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Mobile: price + title card (hidden on lg, shown in sidebar on desktop) */}
          <div className="lg:hidden bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-br from-[#14291c] to-[#1d3d28] px-5 py-5">
              <div className="flex items-start justify-between gap-3 mb-1">
                <div className="text-2xl font-black text-white tracking-tight">
                  {toCurrency(listing.price)}
                </div>
                <span
                  className={`shrink-0 text-[11px] font-bold text-white px-2.5 py-1 rounded-full capitalize mt-0.5 ${
                    listing.listingStatus === "active"
                      ? "bg-[#22a861]"
                      : listing.listingStatus === "sold"
                        ? "bg-red-500"
                        : "bg-amber-500"
                  }`}
                >
                  {listing.listingStatus}
                </span>
              </div>
              <h1 className="text-sm font-semibold text-emerald-200/90 mt-1 leading-snug">
                {listing.title}
              </h1>
              <div className="flex items-center gap-1.5 mt-2 text-emerald-300/70 text-xs">
                <MapPin size={10} />
                {listing.addressLine}, {listing.suburb}
              </div>
              <div className="mt-2.5 pt-2.5 border-t border-white/10">
                <StarRating rating={rating} />
              </div>
            </div>
            {/* CTA buttons on mobile */}
            <div className="px-4 py-3.5 space-y-2">
              <button className="w-full h-10 rounded-xl text-sm font-bold text-white bg-gradient-to-br from-[#22a861] to-[#1a8a4e] shadow-md hover:shadow-lg transition-all active:scale-[0.98]">
                Book a Viewing
              </button>
              <div className="grid grid-cols-2 gap-2">
                {listing.agent.phone && (
                  <a href={`tel:${listing.agent.phone}`} className="block">
                    <button className="w-full h-9 rounded-xl border border-emerald-100 text-xs font-semibold text-[#22a861] bg-emerald-50 hover:bg-emerald-100 transition-colors flex items-center justify-center gap-1.5">
                      <Phone size={12} /> Call
                    </button>
                  </a>
                )}
                <a href={`mailto:${listing.agent.email}`} className="block">
                  <button className="w-full h-9 rounded-xl border border-stone-200 text-xs font-semibold text-slate-600 bg-white hover:bg-stone-50 transition-colors">
                    Send Enquiry
                  </button>
                </a>
              </div>
            </div>
          </div>

          {/* Key specs row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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

          {/* Description */}
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-4 rounded-full bg-[#22a861]" />
              <h2 className="text-sm font-bold text-[#1a1a2e] uppercase tracking-wider">
                About This Property
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-7 border-l-2 border-emerald-100 pl-4">
              {listing.description}
            </p>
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

        {/* ════════════ RIGHT STICKY SIDEBAR ════════════ */}
        <div className="space-y-4 lg:sticky lg:top-[72px]">
          {/* ── Price + CTA card — desktop only (mobile version rendered above in left column) ── */}
          <div className="hidden lg:block bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            {/* Dark header: price + title + address */}
            <div className="bg-gradient-to-br from-[#14291c] to-[#1d3d28] px-5 pt-5 pb-4">
              <div className="flex items-start justify-between gap-3 mb-1">
                <div className="text-3xl font-black text-white tracking-tight leading-none">
                  {toCurrency(listing.price)}
                </div>
                <span
                  className={`shrink-0 text-[11px] font-bold text-white px-2.5 py-1 rounded-full capitalize mt-0.5 ${
                    listing.listingStatus === "active"
                      ? "bg-[#22a861]"
                      : listing.listingStatus === "sold"
                        ? "bg-red-500"
                        : "bg-amber-500"
                  }`}
                >
                  {listing.listingStatus}
                </span>
              </div>
              <p className="text-sm font-semibold text-emerald-100/90 mt-2 leading-snug line-clamp-2">
                {listing.title}
              </p>
              <div className="flex items-center gap-1.5 mt-2 text-emerald-300/70 text-xs">
                <MapPin size={10} />
                {listing.addressLine}, {listing.suburb}
              </div>
              {/* Rating row */}
              <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-1.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={13}
                    className={
                      i < Math.floor(rating)
                        ? "fill-amber-400 text-amber-400"
                        : i === Math.floor(rating) &&
                            rating - Math.floor(rating) >= 0.5
                          ? "fill-amber-200 text-amber-300"
                          : "fill-white/20 text-white/20"
                    }
                  />
                ))}
                <span className="text-white/80 text-xs font-bold ml-1">
                  {rating.toFixed(1)}
                </span>
              </div>
            </div>

            {/* CTA buttons */}
            <div className="px-5 py-4 space-y-2.5">
              <button className="w-full h-11 rounded-xl text-sm font-bold text-white bg-gradient-to-br from-[#22a861] to-[#1a8a4e] shadow-md hover:shadow-lg transition-all active:scale-[0.98]">
                Book a Viewing
              </button>
              {listing.agent.phone && (
                <a href={`tel:${listing.agent.phone}`} className="block">
                  <button className="w-full h-10 rounded-xl border border-emerald-100 text-sm font-semibold text-[#22a861] bg-emerald-50 hover:bg-emerald-100 transition-colors">
                    <span className="flex items-center justify-center gap-2">
                      <Phone size={13} />
                      {listing.agent.phone}
                    </span>
                  </button>
                </a>
              )}
              <a href={`mailto:${listing.agent.email}`} className="block">
                <button className="w-full h-10 rounded-xl border border-stone-200 text-sm font-semibold text-slate-600 bg-white hover:bg-stone-50 transition-colors">
                  Send Enquiry
                </button>
              </a>
            </div>
          </div>

          {/* ── Agent card ──────────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-5">
            {/* Avatar + name */}
            <div className="flex items-center gap-3 mb-3">
              <AgentAvatar name={listing.agent.name} id={listing.agent.id} />
              <div className="min-w-0">
                <div className="font-bold text-[#1a1a2e] text-sm truncate">
                  {listing.agent.name}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Licensed Real Estate Agent
                </div>
                <div className="flex items-center gap-0.5 mt-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={10}
                      className={
                        i < 4
                          ? "fill-amber-400 text-amber-400"
                          : "fill-stone-200 text-stone-200"
                      }
                    />
                  ))}
                  <span className="text-[10px] text-slate-400 ml-1 font-medium">
                    4.0
                  </span>
                </div>
              </div>
            </div>

            {/* Verified badge */}
            <div className="flex items-center gap-1.5 mb-4 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-1.5">
              <Shield size={11} className="text-emerald-600 shrink-0" />
              <span className="text-[11px] font-bold text-emerald-700">
                Verified &amp; Licensed Agent
              </span>
            </div>

            {/* Contact details */}
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2.5">
              Contact
            </div>
            <div className="space-y-2">
              {listing.agent.phone && (
                <a
                  href={`tel:${listing.agent.phone}`}
                  className="flex items-center gap-2.5 text-sm font-semibold text-[#22a861] hover:text-[#1a8a4e] transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                    <Phone size={13} className="text-[#22a861]" />
                  </div>
                  {listing.agent.phone}
                </a>
              )}
              <a
                href={`mailto:${listing.agent.email}`}
                className="flex items-center gap-2.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-stone-50 border border-stone-100 flex items-center justify-center shrink-0">
                  <span className="text-[11px] text-slate-400 font-bold">
                    @
                  </span>
                </div>
                <span className="truncate">{listing.agent.email}</span>
              </a>
            </div>
          </div>

          {/* ── Property details table ───────────────────────── */}
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-4 rounded-full bg-[#22a861]" />
              <h2 className="text-sm font-bold text-[#1a1a2e] uppercase tracking-wider">
                Property Details
              </h2>
            </div>
            <div className="divide-y divide-stone-50 mt-3">
              {[
                {
                  label: "Property ID",
                  value: (
                    <span className="font-mono text-xs font-bold text-[#1a1a2e]">
                      {shortId}
                    </span>
                  ),
                },
                {
                  label: "Type",
                  value: (
                    <span className="font-semibold text-[#1a1a2e]">
                      {typeLabel}
                    </span>
                  ),
                },
                {
                  label: "Suburb",
                  value: (
                    <span className="font-semibold text-[#1a1a2e]">
                      {listing.suburb}
                    </span>
                  ),
                },
                {
                  label: "Bedrooms",
                  value: (
                    <span className="font-semibold text-[#1a1a2e]">
                      {listing.bedrooms}
                    </span>
                  ),
                },
                {
                  label: "Bathrooms",
                  value: (
                    <span className="font-semibold text-[#1a1a2e]">
                      {listing.bathrooms}
                    </span>
                  ),
                },
                {
                  label: "Status",
                  value: (
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full capitalize text-white ${
                        listing.listingStatus === "active"
                          ? "bg-[#22a861]"
                          : listing.listingStatus === "sold"
                            ? "bg-red-500"
                            : "bg-amber-500"
                      }`}
                    >
                      {listing.listingStatus}
                    </span>
                  ),
                },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="text-slate-400 font-medium">{label}</span>
                  {value}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
