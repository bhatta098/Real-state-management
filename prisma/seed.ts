import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.property.deleteMany();
  await prisma.agent.deleteMany();

  const [agentA, agentB] = await Promise.all([
    prisma.agent.create({
      data: {
        name: "Sita Sharma",
        email: "sita@broker.test",
        phone: "+977 98410 00111"
      }
    }),
    prisma.agent.create({
      data: {
        name: "Rajan Thapa",
        email: "rajan@broker.test",
        phone: "+977 98420 00222"
      }
    })
  ]);

  await prisma.property.createMany({
    data: [
      // ── Kathmandu ─────────────────────────────────────────────────────────
      {
        title: "Modern Family Home in Baneshwor",
        description: "Spacious house with open-plan living, courtyard garden and covered parking.",
        suburb: "Kathmandu",
        addressLine: "Baneshwor-10, Kathmandu",
        propertyType: "house",
        price: 18500000,
        bedrooms: 4,
        bathrooms: 2,
        listingStatus: "active",
        internalStatusNotes: "Priority vendor, flexible handing-over date",
        keywords: ["family", "courtyard", "parking"],
        agentId: agentA.id
      },
      {
        title: "Bagmati Riverside Apartment",
        description: "Two-bedroom apartment with riverside views and 24-hour security.",
        suburb: "Kathmandu",
        addressLine: "Teku Road, Kathmandu",
        propertyType: "apartment",
        price: 12000000,
        bedrooms: 2,
        bathrooms: 1,
        listingStatus: "active",
        internalStatusNotes: "Investor-owned, vacant possession available",
        keywords: ["riverside", "balcony", "security"],
        agentId: agentA.id
      },
      {
        title: "Compact Studio Near Thamel",
        description: "Fully furnished studio apartment ideal for young professionals near Thamel.",
        suburb: "Kathmandu",
        addressLine: "Jyatha, Thamel, Kathmandu",
        propertyType: "apartment",
        price: 6500000,
        bedrooms: 1,
        bathrooms: 1,
        listingStatus: "active",
        internalStatusNotes: "Tenant in place until Ashadh 2083",
        keywords: ["studio", "furnished", "thamel"],
        agentId: agentA.id
      },
      // ── Bhaktapur ─────────────────────────────────────────────────────────
      {
        title: "Traditional Newari Townhouse",
        description: "Beautifully preserved Newari architecture near Bhaktapur Durbar Square.",
        suburb: "Bhaktapur",
        addressLine: "Dattatreya Tole, Bhaktapur",
        propertyType: "townhouse",
        price: 9800000,
        bedrooms: 3,
        bathrooms: 2,
        listingStatus: "active",
        internalStatusNotes: "Heritage property — municipality approval required for renovation",
        keywords: ["newari", "heritage", "durbar"],
        agentId: agentB.id
      },
      {
        title: "Corner Plot Family Residence",
        description: "Large corner plot with mountain-view terrace and double car parking.",
        suburb: "Bhaktapur",
        addressLine: "Suryamadhi-3, Bhaktapur",
        propertyType: "house",
        price: 15500000,
        bedrooms: 4,
        bathrooms: 2,
        listingStatus: "active",
        internalStatusNotes: "Owner keen to sell before Dashain",
        keywords: ["corner plot", "mountain view", "double parking"],
        agentId: agentB.id
      },
      {
        title: "Modern Two-Bedroom Apartment",
        description: "Brand-new apartment with modular kitchen and covered terrace.",
        suburb: "Bhaktapur",
        addressLine: "Kamalbinayak-6, Bhaktapur",
        propertyType: "apartment",
        price: 8200000,
        bedrooms: 2,
        bathrooms: 2,
        listingStatus: "active",
        internalStatusNotes: null,
        keywords: ["modern", "terrace", "new build"],
        agentId: agentA.id
      },
      // ── Lalitpur ──────────────────────────────────────────────────────────
      {
        title: "Luxury Villa in Sanepa",
        description: "Premium finishes, Himalayan-view roof terrace and private garden.",
        suburb: "Lalitpur",
        addressLine: "Sanepa-2, Lalitpur",
        propertyType: "house",
        price: 42000000,
        bedrooms: 5,
        bathrooms: 3,
        listingStatus: "active",
        internalStatusNotes: "High-value listing, scheduled viewings only",
        keywords: ["luxury", "himalayan view", "garden"],
        agentId: agentB.id
      },
      {
        title: "Patan Heritage Apartment",
        description: "Top-floor apartment overlooking Patan Durbar Square with rooftop access.",
        suburb: "Lalitpur",
        addressLine: "Mangalbazar, Patan, Lalitpur",
        propertyType: "apartment",
        price: 22000000,
        bedrooms: 3,
        bathrooms: 2,
        listingStatus: "active",
        internalStatusNotes: "Expressions of interest — do not quote price publicly",
        keywords: ["patan", "heritage view", "rooftop"],
        agentId: agentB.id
      },
      {
        title: "Cosy Cottage in Godavari",
        description: "Renovated cottage surrounded by botanical gardens, great for families.",
        suburb: "Lalitpur",
        addressLine: "Godavari-07, Lalitpur",
        propertyType: "house",
        price: 14000000,
        bedrooms: 3,
        bathrooms: 1,
        listingStatus: "active",
        internalStatusNotes: null,
        keywords: ["cottage", "botanical garden", "quiet"],
        agentId: agentA.id
      },
      // ── Pokhara ───────────────────────────────────────────────────────────
      {
        title: "Lakeside Executive Bungalow",
        description: "Spacious bungalow steps from Phewa Lake with Annapurna range views.",
        suburb: "Pokhara",
        addressLine: "Lakeside-6, Pokhara",
        propertyType: "house",
        price: 28000000,
        bedrooms: 4,
        bathrooms: 2,
        listingStatus: "active",
        internalStatusNotes: "Tourism zone — short-term rental permitted",
        keywords: ["lakeside", "annapurna view", "bungalow"],
        agentId: agentA.id
      },
      {
        title: "Investment Apartment Near Airport",
        description: "Fully tenanted 2-bed unit near Pokhara International Airport, strong yield.",
        suburb: "Pokhara",
        addressLine: "Matepani-3, Pokhara",
        propertyType: "apartment",
        price: 7500000,
        bedrooms: 2,
        bathrooms: 1,
        listingStatus: "active",
        internalStatusNotes: "8% gross yield — do not disclose to buyer pre-offer",
        keywords: ["investment", "rental yield", "airport"],
        agentId: agentB.id
      },
      {
        title: "Brand New House in Nayabazar",
        description: "Turnkey 4-bed home on 5 aana land in a growing residential area.",
        suburb: "Pokhara",
        addressLine: "Nayabazar-12, Pokhara",
        propertyType: "house",
        price: 16000000,
        bedrooms: 4,
        bathrooms: 2,
        listingStatus: "active",
        internalStatusNotes: "Builder warranty transferable to buyer",
        keywords: ["new build", "turnkey", "nayabazar"],
        agentId: agentB.id
      },
      // ── Chitwan ──────────────────────────────────────────────────────────
      {
        title: "Jungle View Family Bungalow",
        description: "Peaceful bungalow on the edge of Chitwan National Park with private garden.",
        suburb: "Chitwan",
        addressLine: "Bharatpur-10, Chitwan",
        propertyType: "house",
        price: 11500000,
        bedrooms: 4,
        bathrooms: 2,
        listingStatus: "active",
        internalStatusNotes: "Buffer zone restriction — no commercial use",
        keywords: ["jungle view", "garden", "chitwan"],
        agentId: agentA.id
      },
      {
        title: "Modern Apartment in Bharatpur",
        description: "Brand-new 3-bed apartment with rooftop terrace in the heart of Bharatpur.",
        suburb: "Chitwan",
        addressLine: "Bharatpur-3, Chitwan",
        propertyType: "apartment",
        price: 8800000,
        bedrooms: 3,
        bathrooms: 2,
        listingStatus: "active",
        internalStatusNotes: null,
        keywords: ["modern", "rooftop", "bharatpur"],
        agentId: agentB.id
      },
      {
        title: "Compact Starter Home",
        description: "Affordable 2-bed house ideal for first-time buyers, close to markets and schools.",
        suburb: "Chitwan",
        addressLine: "Ratnanagar-5, Chitwan",
        propertyType: "house",
        price: 6200000,
        bedrooms: 2,
        bathrooms: 1,
        listingStatus: "active",
        internalStatusNotes: null,
        keywords: ["starter home", "affordable", "schools"],
        agentId: agentA.id
      },
      {
        title: "Riverside Townhouse",
        description: "Elegant townhouse on the banks of the Rapti River with mountain backdrop.",
        suburb: "Chitwan",
        addressLine: "Bachhauli-2, Chitwan",
        propertyType: "townhouse",
        price: 13500000,
        bedrooms: 3,
        bathrooms: 2,
        listingStatus: "active",
        internalStatusNotes: "Flood zone B — buyer to review survey",
        keywords: ["riverside", "mountain view", "townhouse"],
        agentId: agentB.id
      },
      {
        title: "Eco-Resort Style Villa",
        description: "Luxury villa designed with sustainable materials, popular with eco-tourism investors.",
        suburb: "Chitwan",
        addressLine: "Sauraha-1, Chitwan",
        propertyType: "house",
        price: 32000000,
        bedrooms: 5,
        bathrooms: 3,
        listingStatus: "active",
        internalStatusNotes: "Tourism investment — high ROI, expressions of interest only",
        keywords: ["eco", "luxury", "sauraha"],
        agentId: agentA.id
      },
      {
        title: "Studio near Chitwan Wildlife Campus",
        description: "Furnished studio steps from the Wildlife Campus, ideal for students and professionals.",
        suburb: "Chitwan",
        addressLine: "Rampur-4, Chitwan",
        propertyType: "apartment",
        price: 4500000,
        bedrooms: 1,
        bathrooms: 1,
        listingStatus: "active",
        internalStatusNotes: null,
        keywords: ["studio", "furnished", "wildlife campus"],
        agentId: agentB.id
      }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
