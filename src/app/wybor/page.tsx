import type { Metadata } from "next";
import { privatePageRobots } from "@/config/site";
import { ChoiceWizard } from "@/modules/search/ui/choice-wizard";
import { getCatalog } from "@/modules/catalog/server/queries";
import { occasions } from "@/modules/catalog/preview-types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pomóż mi wybrać",
  description: "Wybierz okazję i ulubiony typ zapachu w dwupytaniowym kreatorze perfum.",
  robots: privatePageRobots,
};

export default async function ChoicePage() {
  const previewPerfumes = await getCatalog();
  const availableFamilies = Object.fromEntries(
    Object.keys(occasions).map((key) => [
      key,
      [
        ...new Set(
          previewPerfumes
            .filter((perfume) => perfume.occasions.some((value) => value === key))
            .map((perfume) => perfume.family),
        ),
      ],
    ]),
  );

  return (
    <main id="tresc" tabIndex={-1} className="shell inner-page">
      <div className="wizard-layout">
        <header className="page-heading wizard-heading">
          <p className="eyebrow">Kreator demonstracyjny</p>
          <h1>Pomóż mi wybrać</h1>
          <p className="page-intro">
            Wybierz okazję i ulubiony typ zapachu. Jeśli nie masz preferencji, możesz pominąć
            pytanie.
          </p>
        </header>
        {previewPerfumes.length ? (
          <ChoiceWizard availableFamilies={availableFamilies} />
        ) : (
          <p>Katalog jest jeszcze pusty.</p>
        )}
      </div>
    </main>
  );
}
