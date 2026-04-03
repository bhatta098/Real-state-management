/**
 * Curated real-property image library backed by Unsplash CDN.
 *
 * Every exported function is deterministic: the same (propertyType, listingId)
 * pair always returns the same URL, so images never "jump" on re-render or
 * between SSR and client hydration.
 */

const BASE = "https://images.unsplash.com/photo";

function buildUrl(photoId: string, w: number, h: number): string {
  return `${BASE}-${photoId}?w=${w}&h=${h}&fit=crop&crop=center&auto=format&q=80`;
}

/** Maps a seed string to a stable index into an array. */
function pick<T>(arr: readonly T[], seed: string): T {
  const hash = seed.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return arr[hash % arr.length];
}

// ─── Curated exterior shots (by property type) ────────────────────────────────

const HOUSE_EXTERIORS = [
  "1564013799919-ab600027ffc6", // modern white house
  "1600596542815-ffad4c1539a9", // luxury house with landscape
  "1568605114967-8130f3a36994", // suburban family home
  "1513584684374-8bab748fbf90", // classic house exterior
  "1570129477492-45c003edd2be", // house with garden
  "1600607687939-ce8a6c25118c", // contemporary house
] as const;

const APARTMENT_EXTERIORS = [
  "1555636222-cae831e670b3",    // modern apartment complex
  "1536376072261-38c75010e6c9", // residential apartment building
  "1545324418-cc1a3fa10c00",    // urban apartment block
  "1574362848149-11496d93a7c7", // glass apartment tower
  "1560448075-bb485b067938",    // contemporary apartment
] as const;

const VILLA_EXTERIORS = [
  "1580587771525-78b9dba3b914", // modern villa
  "1512917774080-9991f1c4c750", // villa with pool
  "1583608205776-bfd35f0d9f83", // luxury villa
  "1600585154340-be6161a56a0c", // villa exterior
] as const;

const TOWNHOUSE_EXTERIORS = [
  "1605276373954-0240a01adaf9", // row of townhouses
  "1597047084897-51e81819a499", // townhouse exterior
  "1600607687939-ce8a6c25118c", // condo building
  "1568605114967-8130f3a36994", // attached homes
] as const;

// ─── Interior room shots (shared across types) ────────────────────────────────

const LIVING_ROOMS = [
  "1586023492125-27b2c045efd3", // modern living room sofa
  "1555041469-a586c61ea9bc",    // elegant living room
  "1618219944342-824e40a13285", // minimalist living room
  "1493663284031-b7e3aaa4b8e7", // bright living room with view
  "1616137422495-1e9e46e2aa77", // contemporary lounge
] as const;

const BEDROOMS = [
  "1631049307264-da0ec9d70304", // modern master bedroom
  "1560185127-6a8f6e867e41",    // bright airy bedroom
  "1522771739844-6a9f6a868ac4", // cozy double bedroom
  "1588048232827-60d7b5c28de2", // minimalist bedroom
  "1616594039964-ae485718bb91", // clean white bedroom
] as const;

const KITCHENS = [
  "1484154218962-a197022b5858", // modern kitchen with island
  "1556909114-f6e7ad7d3136",    // sleek white kitchen
  "1556909172-54557c7e4fb7",    // open-plan kitchen
  "1556909088-acf6a830c7b6",    // contemporary kitchen
] as const;

const BATHROOMS = [
  "1552321556-86c6c4e18f86",    // modern white bathroom
  "1620626011761-996317702149", // bathroom with natural light
  "1552321554-f9def60e5e6e",    // clean marble bathroom
  "1582268611958-ebfd161ef9cf", // bright tiled bathroom
] as const;

// ─── Agent avatars (professional headshots) ───────────────────────────────────

const AGENT_AVATARS = [
  "1580489944761-15a19d654956", // South Asian woman professional
  "1599566150163-29194dcaad36", // professional man
  "1573497019940-1c28c88b4f3e", // professional woman
  "1560250097-0b93528c311a",    // man in business attire
  "1566492031773-4f4e44671c01", // woman professional headshot
  "1507003211169-0a1dd7228f2d", // professional man smiling
] as const;

// ─── Public API ───────────────────────────────────────────────────────────────

function getExteriorPool(propertyType: string): readonly string[] {
  switch (propertyType.toLowerCase()) {
    case "villa":
      return VILLA_EXTERIORS;
    case "apartment":
    case "studio":
      return APARTMENT_EXTERIORS;
    case "townhouse":
    case "condominium":
      return TOWNHOUSE_EXTERIORS;
    default:
      return HOUSE_EXTERIORS; // house, bungalow, cottage
  }
}

/**
 * Returns the card-thumbnail URL for a listing.
 * Deterministic: same inputs always produce the same URL.
 */
export function getPropertyThumbnail(propertyType: string, listingId: string): string {
  return buildUrl(pick(getExteriorPool(propertyType), listingId), 600, 400);
}

/**
 * Returns a 5-image gallery for the detail page.
 * Order: exterior → living room → bedroom → kitchen → bathroom.
 */
export function getPropertyGallery(propertyType: string, listingId: string): string[] {
  return [
    buildUrl(pick(getExteriorPool(propertyType), listingId + "0"), 1400, 800),
    buildUrl(pick(LIVING_ROOMS, listingId + "1"), 1400, 800),
    buildUrl(pick(BEDROOMS,     listingId + "2"), 1400, 800),
    buildUrl(pick(KITCHENS,     listingId + "3"), 1400, 800),
    buildUrl(pick(BATHROOMS,    listingId + "4"), 1400, 800),
  ];
}

/**
 * Same gallery but at thumbnail resolution (300×200) for the thumbnail strip.
 */
export function getPropertyGalleryThumbs(propertyType: string, listingId: string): string[] {
  return [
    buildUrl(pick(getExteriorPool(propertyType), listingId + "0"), 300, 200),
    buildUrl(pick(LIVING_ROOMS, listingId + "1"), 300, 200),
    buildUrl(pick(BEDROOMS,     listingId + "2"), 300, 200),
    buildUrl(pick(KITCHENS,     listingId + "3"), 300, 200),
    buildUrl(pick(BATHROOMS,    listingId + "4"), 300, 200),
  ];
}

/** Returns a professional avatar URL for an agent. */
export function getAgentAvatar(agentId: string): string {
  return buildUrl(pick(AGENT_AVATARS, agentId), 200, 200);
}

/** Labels for each gallery slot — used as `alt` text. */
export const GALLERY_LABELS = [
  "Exterior",
  "Living Room",
  "Bedroom",
  "Kitchen",
  "Bathroom",
] as const;
