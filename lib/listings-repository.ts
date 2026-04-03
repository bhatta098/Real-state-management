import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";


export type PropertyRow = Prisma.PropertyGetPayload<{
  include: { agent: { select: { id: true; name: true; email: true; phone: true } } };
}>;

const AGENT_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
} as const;

export async function findListings(

  where: Prisma.PropertyWhereInput,
  skip: number,
  take: number,
  sortBy: string = "createdAt",
  sortOrder: "asc" | "desc" = "desc"
): Promise<{ items: PropertyRow[]; total: number }> {
  const orderBy = { [sortBy]: sortOrder } as Prisma.PropertyOrderByWithRelationInput;
  const [items, total] = await Promise.all([
    prisma.property.findMany({
      where,
      skip,
      take,
      orderBy,
      include: { agent: { select: AGENT_SELECT } },
    }),
    prisma.property.count({ where }),
  ]);

  return { items, total };
}

export async function findListingById(id: string): Promise<PropertyRow | null> {
  return prisma.property.findUnique({
    where: { id },
    include: { agent: { select: AGENT_SELECT } },
  });
}
