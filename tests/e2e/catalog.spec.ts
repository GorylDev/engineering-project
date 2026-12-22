import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { assertLocalDatabase } from "../../scripts/lib/database-safety";

test("strona renderuje rekord PostgreSQL bez JavaScriptu klienta", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3100/katalog-bazy");
    await expect(page.getByRole("heading", { name: "Zielony świt" })).toBeVisible();
    await expect(page.getByText("Wpis demonstracyjny", { exact: true })).toHaveCount(48);
    await expect(page.getByText(/Własne dane demonstracyjne projektu Olfunara/)).toHaveCount(48);
    await expect(page.getByRole("heading", { name: "Przykład katalogowy Olfunara" })).toHaveCount(
      0,
    );
  } finally {
    await context.close();
  }
});

test("nowy profil z PostgreSQL działa bez przebudowy aplikacji", async ({ page }) => {
  const connectionString = assertLocalDatabase(
    {
      appEnvironment: process.env.APP_ENV,
      nodeEnvironment: process.env.NODE_ENV,
      databaseUrl: process.env.DATABASE_URL,
    },
    "test",
  );
  const client = new Client({ connectionString });
  const id = randomUUID();
  const slug = "test-" + id;
  const name = "Test " + id.slice(0, 8);
  await client.connect();
  try {
    await client.query(
      `
      INSERT INTO "Perfume" (id, slug, name, description, "familyCode", "concentrationCode", "sourceCode", status, "updatedAt")
      VALUES ($1, $2, $3, 'Profil testowy', 'fresh', 'edt', 'olfunara-demo-v1', 'PUBLISHED', now())
    `,
      [id, slug, name],
    );
    await page.goto("/");
    await page.getByRole("combobox").fill(name);
    await expect(page.getByRole("option", { name: new RegExp(name) })).toBeVisible();
    await page.goto("/szukaj?q=" + encodeURIComponent(name));
    await page
      .getByRole("article")
      .getByRole("link", { name: new RegExp(name) })
      .click();
    await expect(page).toHaveURL("/perfumy/" + slug);
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    await client.query(`UPDATE "Perfume" SET status = 'ARCHIVED' WHERE id = $1`, [id]);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Nie znaleźliśmy tej strony" })).toBeVisible();
  } finally {
    try {
      await client.query('DELETE FROM "Perfume" WHERE id = $1 AND slug = $2', [id, slug]);
    } finally {
      await client.end();
    }
  }
});

test("gotowość aplikacji wymaga połączenia i zmigrowanej tabeli", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
  expect(response.headers()["cache-control"]).toContain("no-store");
});
