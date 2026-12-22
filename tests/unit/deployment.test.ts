import { describe, expect, it } from "vitest";
import { deploymentDatabase } from "../../scripts/lib/deployment";

const direct = "postgresql://test:example@ep-test.eu-central-1.aws.neon.tech/demo?sslmode=require";
const pooled = direct.replace("ep-test.", "ep-test-pooler.");
const production = {
  VERCEL: "1",
  VERCEL_ENV: "production",
  VERCEL_GIT_COMMIT_REF: "main",
  VERCEL_PROJECT_NAME: "olfunara",
  DATABASE_URL: pooled,
  DATABASE_URL_UNPOOLED: direct,
};

describe("wdrożenie katalogu", () => {
  it("rozdziela połączenie do migracji i odczytu", () => {
    expect(deploymentDatabase(production)).toEqual({ direct, pooled });
  });

  it("pomija zapis dla podglądu nawet przy ustawionych adresach", () => {
    expect(deploymentDatabase({ ...production, VERCEL_ENV: "preview" })).toBeNull();
  });

  it.each([
    { VERCEL: "" },
    { VERCEL_ENV: "development" },
    { VERCEL_PROJECT_NAME: "other" },
    { VERCEL_GIT_COMMIT_REF: "feature" },
    { DATABASE_URL_UNPOOLED: "" },
    { DATABASE_URL: direct },
    { DATABASE_URL: pooled.replace("require", "disable") },
    { DATABASE_URL: pooled.replace("demo", "other") },
    { DATABASE_URL_UNPOOLED: direct.replace("ep-test", "ep-other") },
    { DATABASE_URL_UNPOOLED: direct + "&host=localhost" },
  ])("blokuje błędną konfigurację wdrożenia (przypadek %#)", (overrides) => {
    expect(() => deploymentDatabase({ ...production, ...overrides })).toThrow();
  });
});
