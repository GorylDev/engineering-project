import "server-only";
import { cache } from "react";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { getDatabase } from "@/server/database";
import { concentrations, families, occasions, type PerfumePreview } from "../preview-types";
import { toPreview } from "../demo/preview";

const visible = {
  status: "PUBLISHED",
  source: { isDemo: true, usageBasis: { not: null }, checkedAt: { not: null } },
  familyCode: { in: Object.keys(families) },
  concentrationCode: { in: Object.keys(concentrations) },
} satisfies Prisma.PerfumeWhereInput;

const profile = {
  slug: true,
  name: true,
  description: true,
  familyCode: true,
  concentrationCode: true,
  noteCoverage: true,
  occasions: {
    orderBy: { position: "asc" },
    where: { occasionCode: { in: Object.keys(occasions) } },
    select: { occasionCode: true },
  },
  notes: {
    orderBy: { position: "asc" },
    select: { phase: true, note: { select: { name: true } } },
  },
} satisfies Prisma.PerfumeSelect;

function toProfile(row: Prisma.PerfumeGetPayload<{ select: typeof profile }>): PerfumePreview {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    family: row.familyCode as keyof typeof families,
    concentration: row.concentrationCode as keyof typeof concentrations,
    occasions: row.occasions.map((item) => item.occasionCode as keyof typeof occasions),
    notes: row.notes.map(({ note, phase }) => ({ name: note.name, phase })),
    notesComplete: row.noteCoverage === "COMPLETE" && row.notes.length > 0,
  };
}

export async function listDemonstrationPerfumes(database: PrismaClient = getDatabase()) {
  const rows = await database.perfume.findMany({
    where: visible,
    select: { ...profile, source: { select: { label: true } } },
    orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
  });
  return rows.map((row) => ({ ...toProfile(row), sourceLabel: row.source.label }));
}

function isHostedPreview() {
  return process.env.VERCEL_ENV === "preview" && !process.env.DATABASE_URL;
}

export const getCatalog = cache(async (): Promise<PerfumePreview[]> => {
  if (isHostedPreview()) {
    const { demoPerfumes } = await import("../demo/preview-perfumes");
    return demoPerfumes.map(toPreview);
  }
  return listDemonstrationPerfumes();
});

export const getPerfume = cache(async (slug: string) => {
  if (slug.length > 120 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;
  if (isHostedPreview()) {
    return (await getCatalog()).find((profile) => profile.slug === slug) ?? null;
  }
  const row = await getDatabase().perfume.findUnique({
    where: { slug, ...visible },
    select: profile,
  });
  return row ? toProfile(row) : null;
});
