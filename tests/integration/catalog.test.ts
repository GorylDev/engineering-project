import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { assertLocalDatabase } from "../../scripts/lib/database-safety";
import { createDatabaseClient } from "../../src/server/database-client";
import { demoSource, seedDemoCatalog } from "@/modules/catalog/server/demo-data";
import { demoPerfumes } from "@/modules/catalog/demo/preview-perfumes";
import { toPreview } from "@/modules/catalog/demo/preview";
import { listDemonstrationPerfumes } from "@/modules/catalog/server/queries";

const connectionString = assertLocalDatabase(
  {
    appEnvironment: process.env.APP_ENV,
    nodeEnvironment: process.env.NODE_ENV,
    databaseUrl: process.env.DATABASE_URL,
  },
  "test",
);
const database = createDatabaseClient(connectionString);
const prefix = `integration-${randomUUID()}`;

const example = {
  slug: prefix,
  name: "Profil testowy",
  description: "Wyłącznie na czas testu",
  sourceCode: demoSource.code,
  familyCode: "fresh",
  concentrationCode: "edt",
};

afterAll(async () => {
  try {
    await database.perfume.deleteMany({ where: { slug: { startsWith: prefix } } });
    await database.sourceRecord.deleteMany({ where: { code: { startsWith: prefix } } });
  } finally {
    await database.$disconnect();
  }
});

describe("katalog w PostgreSQL", () => {
  it("korzysta z PostgreSQL 18 i odrębnej bazy testowej", async () => {
    const [row] = await database.$queryRaw<
      { version: string; db: string }[]
    >`SELECT version(), current_database() AS db`;
    expect(row?.version).toMatch(/^PostgreSQL 18\./);
    expect(row?.db).toBe("olfunara_test");
  });

  it("zachowuje wszystkie profile, kolejność okazji, fazy nut i pochodzenie", async () => {
    const profiles = await listDemonstrationPerfumes(database);
    const slugs = new Set(demoPerfumes.map((profile) => profile.slug));
    expect(slugs.size).toBe(48);
    expect(profiles.filter((row) => slugs.has(row.slug))).toEqual(
      demoPerfumes.map((profile) => ({ ...toPreview(profile), sourceLabel: demoSource.label })),
    );
    const profile = { slug: { in: [...slugs] } };
    expect(await database.note.count({ where: { perfumes: { some: { perfume: profile } } } })).toBe(
      81,
    );
    expect(await database.perfumeNote.count({ where: { perfume: profile } })).toBe(144);
    expect(await database.perfumeOccasion.count({ where: { perfume: profile } })).toBe(140);
  });

  it("ponowny import zachowuje identyfikatory i daty edycji", async () => {
    const snapshot = () =>
      database.perfume.findMany({
        where: { sourceCode: demoSource.code },
        select: { id: true, updatedAt: true },
        orderBy: { slug: "asc" },
      });
    const before = await snapshot();
    expect(await seedDemoCatalog(database)).toEqual({ added: 0, preserved: 48 });
    expect(await snapshot()).toEqual(before);
  });

  it("ukrywa szkice, archiwum, dane spoza demonstracji i wpisy bez podstawy wykorzystania", async () => {
    const other = prefix + "-other";
    const pending = prefix + "-pending";
    await database.sourceRecord.createMany({
      data: [
        { ...demoSource, code: other, isDemo: false, checkedAt: new Date() },
        { ...demoSource, code: pending, usageBasis: null, checkedAt: new Date() },
      ],
    });
    await database.perfume.createMany({
      data: [
        example,
        { ...example, slug: prefix + "-archive", status: "ARCHIVED" },
        { ...example, slug: other, sourceCode: other, status: "PUBLISHED" },
        { ...example, slug: pending, sourceCode: pending, status: "PUBLISHED" },
        { ...example, slug: prefix + "-visible", status: "PUBLISHED" },
      ],
    });
    const rows = await listDemonstrationPerfumes(database);
    expect(rows.filter((row) => row.slug.startsWith(prefix)).map((row) => row.slug)).toEqual([
      prefix + "-visible",
    ]);
  });

  it("nie nadpisuje cudzego profilu ani nie importuje części paczki przy konflikcie", async () => {
    const slug = prefix + "-conflict";
    await database.sourceRecord.create({ data: { ...demoSource, code: slug } });
    const existing = await database.perfume.create({
      data: { ...example, slug, sourceCode: slug },
    });
    const missing = prefix + "-new";
    await expect(
      seedDemoCatalog(database, [
        { ...demoPerfumes[0], slug: missing },
        { ...demoPerfumes[1], slug },
      ]),
    ).rejects.toThrow("innego źródła");
    expect(await database.perfume.findUnique({ where: { slug } })).toEqual(existing);
    expect(await database.perfume.findUnique({ where: { slug: missing } })).toBeNull();
  });

  it("weryfikuje fazy nut i kody słowników przed zapisem", async () => {
    const invalid = { ...demoPerfumes[0], slug: prefix + "-invalid" };
    await expect(seedDemoCatalog(database, [{ ...invalid, family: "unknown" }])).rejects.toThrow();
    await expect(
      seedDemoCatalog(database, [{ ...invalid, notes: { opening: "X", heart: "X", base: "Y" } }]),
    ).rejects.toThrow();
    await expect(seedDemoCatalog(database, [invalid, invalid])).rejects.toThrow("Powtórzony");
    expect(await database.perfume.count({ where: { slug: invalid.slug } })).toBe(0);
  });

  it.each([{ name: "   " }, { slug: "INVALID SLUG" }, { description: " " }, { sortOrder: -1 }])(
    "ograniczenia profilu odrzucają %j",
    async (invalid) => {
      await expect(
        database.perfume.create({
          data: {
            ...example,
            slug: prefix + "-" + randomUUID(),
            ...invalid,
          },
        }),
      ).rejects.toThrow();
    },
  );

  it("wymusza unikalny adres i istniejące źródło", async () => {
    await expect(
      database.perfume.create({ data: { ...example, slug: "zielony-swit" } }),
    ).rejects.toMatchObject({ code: "P2002" });
    await expect(
      database.perfume.create({
        data: { ...example, slug: prefix + "-orphan", sourceCode: prefix + "-missing" },
      }),
    ).rejects.toMatchObject({ code: "P2003" });
    await expect(
      database.sourceRecord.create({
        data: { ...demoSource, code: prefix + "-empty", label: "  " },
      }),
    ).rejects.toThrow();
  });

  it("chroni słownik i usuwa tylko powiązania usuniętego profilu", async () => {
    const { id: noteId } = await database.note.findUniqueOrThrow({ where: { name: "Cedr" } });
    const { id: perfumeId } = await database.perfume.create({
      data: { ...example, slug: prefix + "-cascade" },
    });
    await database.perfumeNote.create({ data: { perfumeId, noteId, position: 0 } });
    await expect(
      database.perfumeNote.create({ data: { perfumeId, noteId, position: 1, phase: "BASE" } }),
    ).rejects.toMatchObject({ code: "P2002" });
    await expect(
      database.perfumeOccasion.create({
        data: { perfumeId, occasionCode: "missing", position: 0 },
      }),
    ).rejects.toMatchObject({ code: "P2003" });
    await database.perfume.delete({ where: { id: perfumeId } });
    expect(await database.perfumeNote.count({ where: { perfumeId } })).toBe(0);
    expect(await database.note.findUnique({ where: { id: noteId } })).not.toBeNull();
  });

  it("rozróżnia warianty, wymusza dodatnią objętość i blokuje duplikaty", async () => {
    const { id: perfumeId } = await database.perfume.create({
      data: { ...example, slug: prefix + "-variants" },
    });
    const variant = {
      perfumeId,
      sourceCode: demoSource.code,
      volumeMl: "1.50",
      packaging: "SAMPLE",
      condition: "NEW",
    } as const;
    await expect(
      database.productVariant.create({ data: { ...variant, volumeMl: 0 } }),
    ).rejects.toThrow();
    await database.productVariant.create({ data: variant });
    await expect(
      database.productVariant.create({ data: { ...variant, volumeMl: 1.5 } }),
    ).rejects.toMatchObject({ code: "P2002" });
    await database.productVariant.create({ data: { ...variant, packaging: "TESTER" } });
    expect(await database.productVariant.count({ where: { perfumeId } })).toBe(2);
  });

  it("błąd powiązania wycofuje całą transakcję", async () => {
    const slug = prefix + "-rollback";
    await expect(
      database.$transaction(async (tx) => {
        const row = await tx.perfume.create({ data: { ...example, slug } });
        await tx.perfumeNote.create({ data: { perfumeId: row.id, noteId: -1, position: 0 } });
      }),
    ).rejects.toMatchObject({ code: "P2003" });
    expect(await database.perfume.count({ where: { slug } })).toBe(0);
  });
});
