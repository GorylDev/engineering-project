BEGIN;

CREATE TYPE "PublicationStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

CREATE TYPE "NoteCoverage" AS ENUM ('UNKNOWN', 'PARTIAL', 'COMPLETE');

CREATE TYPE "NotePhase" AS ENUM ('OPENING', 'HEART', 'BASE');

CREATE TYPE "Packaging" AS ENUM ('BOTTLE', 'REFILL', 'SAMPLE', 'TESTER');

CREATE TYPE "ProductCondition" AS ENUM ('NEW', 'OPENED', 'USED');

ALTER TABLE "Perfume"
ADD COLUMN     "brandId" UUID,
ADD COLUMN     "concentrationCode" VARCHAR(40),
ADD COLUMN     "familyCode" VARCHAR(40),
ADD COLUMN     "noteCoverage" "NoteCoverage" NOT NULL DEFAULT 'UNKNOWN',
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "sourceCode" VARCHAR(80),
ADD COLUMN     "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT';

CREATE TABLE "SourceRecord" (
    "code" VARCHAR(80) NOT NULL,
    "label" VARCHAR(200) NOT NULL,
    "url" VARCHAR(2048),
    "usageBasis" VARCHAR(500),
    "checkedAt" TIMESTAMPTZ(3),
    "isDemo" BOOLEAN NOT NULL,

    CONSTRAINT "SourceRecord_pkey" PRIMARY KEY ("code")
);

INSERT INTO "SourceRecord" ("code", "label", "isDemo")
SELECT 'legacy-' || "id"::text, "sourceLabel", "isDemo" FROM "Perfume";

UPDATE "Perfume" SET "sourceCode" = 'legacy-' || "id"::text;

ALTER TABLE "Perfume"
    ALTER COLUMN "sourceCode" SET NOT NULL,
    DROP COLUMN "sourceLabel",
    DROP COLUMN "isDemo",
    ADD CONSTRAINT "Perfume_order_nonnegative" CHECK ("sortOrder" >= 0);

CREATE TABLE "Brand" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "name" VARCHAR(120) NOT NULL,

    CONSTRAINT "Brand_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Note" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,

    CONSTRAINT "Note_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "NoteAlias" (
    "name" VARCHAR(100) NOT NULL,
    "noteId" INTEGER NOT NULL,

    CONSTRAINT "NoteAlias_pkey" PRIMARY KEY ("name")
);

CREATE TABLE "PerfumeNote" (
    "perfumeId" UUID NOT NULL,
    "noteId" INTEGER NOT NULL,
    "phase" "NotePhase",
    "position" INTEGER NOT NULL,

    CONSTRAINT "PerfumeNote_pkey" PRIMARY KEY ("perfumeId","noteId")
);

CREATE TABLE "FragranceFamily" (
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(100) NOT NULL,

    CONSTRAINT "FragranceFamily_pkey" PRIMARY KEY ("code")
);

CREATE TABLE "Concentration" (
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(100) NOT NULL,

    CONSTRAINT "Concentration_pkey" PRIMARY KEY ("code")
);

CREATE TABLE "Occasion" (
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(100) NOT NULL,

    CONSTRAINT "Occasion_pkey" PRIMARY KEY ("code")
);

CREATE TABLE "PerfumeOccasion" (
    "perfumeId" UUID NOT NULL,
    "occasionCode" VARCHAR(40) NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "PerfumeOccasion_pkey" PRIMARY KEY ("perfumeId","occasionCode")
);

CREATE TABLE "Season" (
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(100) NOT NULL,

    CONSTRAINT "Season_pkey" PRIMARY KEY ("code")
);

CREATE TABLE "PerfumeSeason" (
    "perfumeId" UUID NOT NULL,
    "seasonCode" VARCHAR(40) NOT NULL,

    CONSTRAINT "PerfumeSeason_pkey" PRIMARY KEY ("perfumeId","seasonCode")
);

CREATE TABLE "Accord" (
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(100) NOT NULL,

    CONSTRAINT "Accord_pkey" PRIMARY KEY ("code")
);

CREATE TABLE "PerfumeAccord" (
    "perfumeId" UUID NOT NULL,
    "accordCode" VARCHAR(40) NOT NULL,

    CONSTRAINT "PerfumeAccord_pkey" PRIMARY KEY ("perfumeId","accordCode")
);

CREATE TABLE "ProductVariant" (
    "id" UUID NOT NULL,
    "perfumeId" UUID NOT NULL,
    "volumeMl" DECIMAL(8,2) NOT NULL,
    "packaging" "Packaging" NOT NULL,
    "condition" "ProductCondition" NOT NULL,
    "sourceCode" VARCHAR(80) NOT NULL,

    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MediaAsset" (
    "id" UUID NOT NULL,
    "perfumeId" UUID NOT NULL,
    "path" VARCHAR(500) NOT NULL,
    "altText" VARCHAR(250) NOT NULL,
    "sourceCode" VARCHAR(80) NOT NULL,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Brand_slug_key" ON "Brand"("slug");

CREATE UNIQUE INDEX "Note_name_key" ON "Note"("name");

CREATE INDEX "NoteAlias_noteId_idx" ON "NoteAlias"("noteId");

CREATE INDEX "PerfumeNote_noteId_perfumeId_idx" ON "PerfumeNote"("noteId", "perfumeId");

CREATE UNIQUE INDEX "PerfumeNote_perfumeId_position_key" ON "PerfumeNote"("perfumeId", "position");

CREATE UNIQUE INDEX "FragranceFamily_name_key" ON "FragranceFamily"("name");

CREATE UNIQUE INDEX "Concentration_name_key" ON "Concentration"("name");

CREATE UNIQUE INDEX "Occasion_name_key" ON "Occasion"("name");

CREATE INDEX "PerfumeOccasion_occasionCode_perfumeId_idx" ON "PerfumeOccasion"("occasionCode", "perfumeId");

CREATE UNIQUE INDEX "PerfumeOccasion_perfumeId_position_key" ON "PerfumeOccasion"("perfumeId", "position");

CREATE UNIQUE INDEX "Season_name_key" ON "Season"("name");

CREATE INDEX "PerfumeSeason_seasonCode_perfumeId_idx" ON "PerfumeSeason"("seasonCode", "perfumeId");

CREATE UNIQUE INDEX "Accord_name_key" ON "Accord"("name");

CREATE INDEX "PerfumeAccord_accordCode_perfumeId_idx" ON "PerfumeAccord"("accordCode", "perfumeId");

CREATE INDEX "ProductVariant_sourceCode_idx" ON "ProductVariant"("sourceCode");

CREATE UNIQUE INDEX "ProductVariant_perfumeId_volumeMl_packaging_condition_key" ON "ProductVariant"("perfumeId", "volumeMl", "packaging", "condition");

CREATE INDEX "MediaAsset_sourceCode_idx" ON "MediaAsset"("sourceCode");

CREATE UNIQUE INDEX "MediaAsset_perfumeId_path_key" ON "MediaAsset"("perfumeId", "path");

CREATE INDEX "Perfume_status_sortOrder_slug_idx" ON "Perfume"("status", "sortOrder", "slug");

CREATE INDEX "Perfume_sourceCode_idx" ON "Perfume"("sourceCode");

CREATE INDEX "Perfume_brandId_idx" ON "Perfume"("brandId");

CREATE INDEX "Perfume_familyCode_idx" ON "Perfume"("familyCode");

CREATE INDEX "Perfume_concentrationCode_idx" ON "Perfume"("concentrationCode");

ALTER TABLE "Perfume" ADD CONSTRAINT "Perfume_sourceCode_fkey" FOREIGN KEY ("sourceCode") REFERENCES "SourceRecord"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Perfume" ADD CONSTRAINT "Perfume_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Perfume" ADD CONSTRAINT "Perfume_familyCode_fkey" FOREIGN KEY ("familyCode") REFERENCES "FragranceFamily"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Perfume" ADD CONSTRAINT "Perfume_concentrationCode_fkey" FOREIGN KEY ("concentrationCode") REFERENCES "Concentration"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "NoteAlias" ADD CONSTRAINT "NoteAlias_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PerfumeNote" ADD CONSTRAINT "PerfumeNote_perfumeId_fkey" FOREIGN KEY ("perfumeId") REFERENCES "Perfume"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PerfumeNote" ADD CONSTRAINT "PerfumeNote_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "PerfumeOccasion" ADD CONSTRAINT "PerfumeOccasion_perfumeId_fkey" FOREIGN KEY ("perfumeId") REFERENCES "Perfume"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PerfumeOccasion" ADD CONSTRAINT "PerfumeOccasion_occasionCode_fkey" FOREIGN KEY ("occasionCode") REFERENCES "Occasion"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "PerfumeSeason" ADD CONSTRAINT "PerfumeSeason_perfumeId_fkey" FOREIGN KEY ("perfumeId") REFERENCES "Perfume"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PerfumeSeason" ADD CONSTRAINT "PerfumeSeason_seasonCode_fkey" FOREIGN KEY ("seasonCode") REFERENCES "Season"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "PerfumeAccord" ADD CONSTRAINT "PerfumeAccord_perfumeId_fkey" FOREIGN KEY ("perfumeId") REFERENCES "Perfume"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PerfumeAccord" ADD CONSTRAINT "PerfumeAccord_accordCode_fkey" FOREIGN KEY ("accordCode") REFERENCES "Accord"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_perfumeId_fkey" FOREIGN KEY ("perfumeId") REFERENCES "Perfume"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_sourceCode_fkey" FOREIGN KEY ("sourceCode") REFERENCES "SourceRecord"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_perfumeId_fkey" FOREIGN KEY ("perfumeId") REFERENCES "Perfume"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_sourceCode_fkey" FOREIGN KEY ("sourceCode") REFERENCES "SourceRecord"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "SourceRecord"
    ADD CONSTRAINT "SourceRecord_code_format" CHECK ("code" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    ADD CONSTRAINT "SourceRecord_label_not_blank" CHECK (length(btrim("label")) > 0),
    ADD CONSTRAINT "SourceRecord_usage_not_blank" CHECK ("usageBasis" ~ '[^[:space:]]'),
    ADD CONSTRAINT "SourceRecord_url_format" CHECK ("url" ~ '^https?://[^[:space:]]+$');

ALTER TABLE "Brand"
    ADD CONSTRAINT "Brand_name_not_blank" CHECK ("name" ~ '[^[:space:]]'),
    ADD CONSTRAINT "Brand_slug_format" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

ALTER TABLE "FragranceFamily"
    ADD CONSTRAINT "FragranceFamily_code_format" CHECK ("code" ~ '^[a-z][a-z0-9-]*$'),
    ADD CONSTRAINT "FragranceFamily_name_not_blank" CHECK ("name" ~ '[^[:space:]]' AND "name" = btrim("name"));

ALTER TABLE "Occasion"
    ADD CONSTRAINT "Occasion_code_format" CHECK ("code" ~ '^[a-z][a-z0-9-]*$'),
    ADD CONSTRAINT "Occasion_name_not_blank" CHECK ("name" ~ '[^[:space:]]' AND "name" = btrim("name"));

ALTER TABLE "Accord"
    ADD CONSTRAINT "Accord_code_format" CHECK ("code" ~ '^[a-z][a-z0-9-]*$'),
    ADD CONSTRAINT "Accord_name_not_blank" CHECK ("name" ~ '[^[:space:]]' AND "name" = btrim("name"));

ALTER TABLE "Season"
    ADD CONSTRAINT "Season_code_format" CHECK ("code" ~ '^[a-z][a-z0-9-]*$'),
    ADD CONSTRAINT "Season_name_not_blank" CHECK ("name" ~ '[^[:space:]]' AND "name" = btrim("name"));

ALTER TABLE "Concentration"
    ADD CONSTRAINT "Concentration_code_format" CHECK ("code" ~ '^[a-z][a-z0-9-]*$'),
    ADD CONSTRAINT "Concentration_name_not_blank" CHECK ("name" ~ '[^[:space:]]' AND "name" = btrim("name"));

ALTER TABLE "Note"
    ADD CONSTRAINT "Note_name_not_blank" CHECK ("name" ~ '[^[:space:]]' AND "name" = btrim("name"));

ALTER TABLE "NoteAlias"
    ADD CONSTRAINT "NoteAlias_name_not_blank" CHECK ("name" ~ '[^[:space:]]' AND "name" = btrim("name"));

ALTER TABLE "PerfumeNote"
    ADD CONSTRAINT "PerfumeNote_position_nonnegative" CHECK ("position" >= 0);

ALTER TABLE "PerfumeOccasion"
    ADD CONSTRAINT "PerfumeOccasion_position_nonnegative" CHECK ("position" >= 0);

ALTER TABLE "ProductVariant"
    ADD CONSTRAINT "ProductVariant_volume_positive" CHECK ("volumeMl" > 0 AND "volumeMl" <> 'NaN');

ALTER TABLE "MediaAsset"
    ADD CONSTRAINT "MediaAsset_path_not_blank" CHECK ("path" ~ '[^[:space:]]'),
    ADD CONSTRAINT "MediaAsset_alt_not_blank" CHECK ("altText" ~ '[^[:space:]]');

COMMIT;
