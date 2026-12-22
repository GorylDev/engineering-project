import "server-only";
import { z } from "zod";
import type { PrismaClient } from "@/generated/prisma/client";
import { demoPerfumes } from "../demo/preview-perfumes";
import { concentrations, families, occasions } from "../preview-types";

export const demoSource = {
  code: "olfunara-demo-v1",
  label: "Własne dane demonstracyjne projektu Olfunara",
  usageBasis: "Autorskie, fikcyjne kompozycje opracowane na potrzeby demonstracji katalogu.",
  isDemo: true,
} as const;

const note = z.string().trim().min(1).max(100);
const profileSchema = z.object({
  slug: z
    .string()
    .max(120)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(1000),
  family: z.string().refine((code) => Object.hasOwn(families, code)),
  concentration: z.string().refine((code) => Object.hasOwn(concentrations, code)),
  occasions: z
    .array(z.string().refine((code) => Object.hasOwn(occasions, code)))
    .min(1)
    .refine((values) => new Set(values).size === values.length),
  notes: z
    .object({ opening: note, heart: note, base: note })
    .refine((notes) => new Set(Object.values(notes)).size === 3),
});

function entries(dictionary: Record<string, string>) {
  return Object.entries(dictionary).map(([code, name]) => ({ code, name }));
}

const phases = [
  ["opening", "OPENING"],
  ["heart", "HEART"],
  ["base", "BASE"],
] as const;

export async function seedDemoCatalog(database: PrismaClient, input: unknown = demoPerfumes) {
  const profiles = z.array(profileSchema).min(1).parse(input);
  const slugs = profiles.map((profile) => profile.slug);
  if (new Set(slugs).size !== profiles.length) throw new Error("Powtórzony adres profilu.");

  return database.$transaction(
    async (tx) => {
      const source = await tx.sourceRecord.upsert({
        where: { code: demoSource.code },
        create: { ...demoSource, checkedAt: new Date() },
        update: {},
      });
      if (
        !source.isDemo ||
        source.label !== demoSource.label ||
        source.usageBasis !== demoSource.usageBasis ||
        !source.checkedAt
      ) {
        throw new Error("Konflikt źródła danych demonstracyjnych.");
      }

      const existing = await tx.perfume.findMany({
        where: { slug: { in: slugs } },
        select: { slug: true, sourceCode: true },
      });
      if (existing.some((row) => row.sourceCode !== source.code)) {
        throw new Error("Adres profilu jest już przypisany do innego źródła.");
      }

      const known = new Set(existing.map((row) => row.slug));
      const missing = profiles
        .map((profile, sortOrder) => ({ ...profile, sortOrder }))
        .filter((profile) => !known.has(profile.slug));
      if (!missing.length) return { added: 0, preserved: existing.length };

      await tx.fragranceFamily.createMany({ data: entries(families), skipDuplicates: true });
      await tx.concentration.createMany({ data: entries(concentrations), skipDuplicates: true });
      await tx.occasion.createMany({ data: entries(occasions), skipDuplicates: true });

      const names = [...new Set(missing.flatMap((profile) => Object.values(profile.notes)))];
      await tx.note.createMany({ data: names.map((name) => ({ name })), skipDuplicates: true });
      const notes = await tx.note.findMany({ where: { name: { in: names } } });
      const noteIds = new Map(notes.map(({ name, id }) => [name, id]));

      const inserted = await tx.perfume.createManyAndReturn({
        data: missing.map((profile) => ({
          slug: profile.slug,
          name: profile.name,
          description: profile.description,
          familyCode: profile.family,
          concentrationCode: profile.concentration,
          sortOrder: profile.sortOrder,
          sourceCode: source.code,
          noteCoverage: "COMPLETE",
          status: "PUBLISHED",
        })),
        select: { id: true, slug: true },
      });
      const perfumeIds = new Map(inserted.map(({ slug, id }) => [slug, id]));
      await tx.perfumeNote.createMany({
        data: missing.flatMap((profile) =>
          phases.map(([key, phase], position) => ({
            perfumeId: perfumeIds.get(profile.slug)!,
            noteId: noteIds.get(profile.notes[key])!,
            phase,
            position,
          })),
        ),
      });
      await tx.perfumeOccasion.createMany({
        data: missing.flatMap((profile) =>
          profile.occasions.map((occasionCode, position) => ({
            perfumeId: perfumeIds.get(profile.slug)!,
            occasionCode,
            position,
          })),
        ),
      });
      return { added: inserted.length, preserved: existing.length };
    },
    { isolationLevel: "Serializable" },
  );
}
