import { expect, test, type Page } from "@playwright/test";

async function expectNoHorizontalOverflow(page: Page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    .toBe(true);
}

test("podpowiedzi po kliknięciu, historia wyborów i prefiksy z klawiatury", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("combobox", { name: /Nazwa perfum/ });
  await search.click();
  await expect(page.getByText("Szybkie filtry")).toBeVisible();
  await page.getByRole("option", { name: /Do pracy/ }).click();
  await expect(page).toHaveURL(/szukaj\?occasion=work$/);
  await expect(page.getByRole("article")).toHaveCount(12);
  await page.getByRole("link", { name: "Strona 2" }).click();
  await expect(page).toHaveURL(/occasion=work&page=2#results-title$/);
  await expect(page.getByRole("article")).toHaveCount(7);
  await page.goto("/");
  await search.click();
  await expect(page.getByText(/Najczęściej wybierane/)).toBeVisible();
  await expect(page.getByRole("option").first()).toContainText("Do pracy");
  await page.screenshot({
    path: "test-results/visual/suggestions-desktop.png",
    animations: "disabled",
  });
  await search.fill("z");
  await expect(page.getByRole("option", { name: /Zielony świt/ })).toBeVisible();
  await search.fill("swit");
  await search.press("ArrowDown");
  await expect(page.getByRole("option", { selected: true })).toContainText("Zielony świt");
  await search.press("Enter");
  await expect(page).toHaveURL(/perfumy\/zielony-swit$/);
  await page.getByRole("link", { name: "Białe piżmo" }).click();
  await expect(page.getByRole("link", { name: /Usuń warunek Z nutą: Białe piżmo/ })).toBeVisible();
});

test("wybór podpowiedzi w dialogu zachowuje pozostałe filtry", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto("/szukaj");
  await page.getByRole("button", { name: /Filtry 0/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("combobox", { name: "Okazja", exact: true }).selectOption("work");
  const search = dialog.getByRole("combobox", { name: /Nazwa perfum/ });
  await search.fill("ced");
  await expect(dialog.getByRole("option", { name: /Cedr Nuta/ })).toBeVisible();
  await search.press("Escape");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("listbox")).toBeHidden();
  await search.fill("berg");
  await dialog.getByRole("option", { name: /Bergamotka/ }).click();
  await expect(page).toHaveURL(/occasion=work&note=Bergamotka$/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("article")).toHaveCount(2);
});

test("przeglądanie kompozycji, obrót flakonu i powrót do zdjęcia", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Kolejne zapachy" }).click();
  await expect(page.getByRole("heading", { name: /Sól na skórze/ })).toBeVisible();
  await page.getByRole("button", { name: "Poprzednie zapachy" }).click();
  await expect(page.getByRole("heading", { name: /Zielony świt/ })).toBeVisible();
  await page.getByRole("button", { name: "Flakon 3D" }).click();
  const slider = page.getByRole("slider", { name: "Obróć flakon" });
  await expect(slider).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "test-results/visual/viewer-desktop.png", animations: "disabled" });
  await slider.press("ArrowLeft");
  await expect(slider).toHaveValue("332");
  const stage = page.locator(".bottle-stage");
  await stage.dragTo(stage, {
    sourcePosition: { x: 120, y: 160 },
    targetPosition: { x: 240, y: 160 },
  });
  await expect(slider).not.toHaveValue("332");
  await page.getByRole("button", { name: "Przywróć ustawienie flakonu" }).click();
  await expect(slider).toHaveValue("333");
  await page.getByRole("button", { name: "Wróć do podglądu" }).click();
  await expect(slider).toBeHidden();
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto("/perfumy/szafranowa-nic");
  await page.getByRole("button", { name: "Flakon 3D" }).click();
  await expect(slider).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page
    .locator(".detail-viewer")
    .screenshot({ path: "test-results/visual/viewer-mobile.png", animations: "disabled" });
  const cap = await page.locator(".cap .front").boundingBox();
  const button = await page.getByRole("button", { name: "Wróć do podglądu" }).boundingBox();
  expect(cap && button && cap.y > button.y + button.height).toBe(true);
});

test("mobilne podpowiedzi i kontakt sklepu demonstracyjnego", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto("/");
  const input = page.getByRole("combobox");
  await input.fill("piz");
  await expect(page.getByRole("option", { name: /Białe piżmo/ })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.screenshot({
    path: "test-results/visual/suggestions-mobile.png",
    animations: "disabled",
  });
  await input.press("Escape");
  await page.getByRole("link", { name: "Kontakt", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Odwiedź nasz sklep" })).toBeInViewport();
  await expect(page.getByTitle("Mapa centrum Częstochowy")).toHaveAttribute(
    "src",
    /^https:\/\/www.openstreetmap.org\/export\//,
  );
  await expect(page.getByRole("link", { name: "Otwórz mapę" })).toHaveAttribute(
    "href",
    /openstreetmap.org/,
  );
  await expect(page.getByText("Nieczynne")).toBeVisible();
});

test("blokada pamięci przeglądarki nie blokuje podpowiedzi ani wyszukiwania", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Pamięć niedostępna");
      },
    }),
  );
  await page.goto("/");
  await page.getByRole("combobox").click();
  await page.getByRole("option", { name: /Na co dzień/ }).click();
  await expect(page).toHaveURL(/occasion=everyday$/);
  await expect(page.getByRole("status")).toHaveText("Liczba wyników: 25");
});

test("wyszukiwanie po nucie prowadzi do profilu i pokazuje pusty wynik", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Nazwa perfum, nuta lub okazja" }).fill("bergamotka");
  await page.getByRole("button", { name: "Szukaj", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Liczba wyników: 4");
  await page.getByRole("link", { name: /Zielony świt/ }).click();
  await expect(page.getByRole("heading", { name: "Zielony świt" })).toBeVisible();
  await expect(page.getByText("Białe piżmo", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Ten profil jest fikcyjny, dlatego nie ma powiązanych ofert."),
  ).toBeVisible();

  await page.goto("/szukaj?q=xyzxyz");
  await expect(page.getByRole("heading", { name: "Brak pasujących zapachów" })).toBeVisible();
  await page.getByRole("link", { name: "Wyczyść wszystkie filtry" }).click();
  await expect(page.getByRole("status")).toHaveText("Liczba wyników: 48");
});

test("na telefonie można otworzyć i zamknąć filtry klawiaturą oraz zastosować wykluczenie", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto("/szukaj?occasion=work");
  const trigger = page.getByRole("button", { name: /Filtry 1/ });
  const dialog = page.getByRole("dialog", { name: "Filtry" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Zamknij" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole("combobox", { name: "Wykluczona nuta" }).fill("pizmo");
  await dialog.getByRole("button", { name: "Zastosuj filtry" }).click();
  await expect(page.getByRole("button", { name: /Filtry 2/ })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Liczba wyników: 13");
  await expect(page.getByRole("heading", { name: "Cichy cedr" })).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("kreator zachowuje odpowiedzi po cofnięciu i stosuje oba warunki", async ({ page }) => {
  await page.goto("/wybor");
  await page.getByRole("radio", { name: "Na wieczór" }).check();
  await page.getByRole("button", { name: "Dalej" }).click();
  await expect(page.getByText("Jaki zapach lubisz?", { exact: true })).toBeFocused();
  await page.getByRole("radio", { name: "Ciepły, jak wanilia i przyprawy" }).check();
  await page.getByRole("button", { name: "Wstecz" }).click();
  await expect(page.getByRole("radio", { name: "Na wieczór" })).toBeChecked();
  await page.getByRole("button", { name: "Dalej" }).click();
  await expect(page.getByRole("radio", { name: "Ciepły, jak wanilia i przyprawy" })).toBeChecked();
  await page.getByRole("button", { name: "Pokaż wyniki" }).click();
  await expect(page.getByRole("status")).toHaveText("Liczba wyników: 4");
  await expect(page.getByRole("heading", { name: "Po zmierzchu" })).toBeVisible();
});

test("nagłówek mieści się w dwóch wierszach od 320 do 1920 px", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { level: 1 });
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 360, 390, 575, 600, 768, 785, 850, 961, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 820 });
    const lines = await heading.evaluate(
      (element) =>
        element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight),
    );
    expect(lines, `Szerokość ${width} px`).toBeCloseTo(2, 1);
    await expectNoHorizontalOverflow(page);
  }
});

test("układy od 360 px, polskie glify i zrzuty desktop oraz mobile", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const fonts = await page.evaluate(async () => {
    const sample = "ĄĆĘŁŃÓŚŹŻ ąćęłńóśźż";
    const text = await document.fonts.load('16px "DM Sans Variable"', sample);
    const heading = await document.fonts.load('700 40px "Manrope Variable"', sample);
    return [text.length, heading.length];
  });
  expect(fonts.every((count) => count >= 2)).toBe(true);
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: "test-results/visual/home-desktop.png", fullPage: true });
  await page.getByRole("link", { name: /Do pracy/ }).click();
  await expect(page.getByRole("status")).toHaveText("Liczba wyników: 19");
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: "test-results/visual/results-desktop.png", fullPage: true });

  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Szukaj", exact: true })).toBeInViewport();
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: "test-results/visual/home-mobile.png", fullPage: true });
  await page.goto("/szukaj?occasion=work");
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: "test-results/visual/results-mobile.png", fullPage: true });
  await page.getByRole("button", { name: /Filtry 1/ }).focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Zamknij" })).toHaveCSS("outline-width", "3px");
  await page.screenshot({ path: "test-results/visual/filters-mobile.png" });
  await page.goto("/perfumy/cichy-cedr");
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: "test-results/visual/detail-mobile.png", fullPage: true });
  await page.goto("/wybor");
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: "test-results/visual/wizard-mobile.png", fullPage: true });

  await page.goto("/przewodnik");
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: "test-results/visual/guide-mobile.png", fullPage: true });

  for (const width of [320, 768]) {
    await page.setViewportSize({ width, height: 820 });
    await page.goto("/");
    await expectNoHorizontalOverflow(page);
    await page.goto("/szukaj?q=" + "a".repeat(80));
    await expectNoHorizontalOverflow(page);
  }
});

test("przewodnik jest dostępny z menu, a fikcyjne profile mają noindex", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Przejdź do treści" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  await page
    .getByRole("navigation", { name: "Menu główne" })
    .getByRole("link", { name: "Przewodnik" })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Przewodnik po perfumach" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Przewodnik", exact: true }).first()).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.getByRole("link", { name: "Koncentracje", exact: true }).click();
  await expect(page).toHaveURL(/\/przewodnik#koncentracje$/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /EDT i EDP/);

  for (const path of ["/szukaj?q=bergamotka", "/perfumy/zielony-swit", "/wybor"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
});
