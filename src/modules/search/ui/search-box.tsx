import Form from "next/form";
import { ActionButton } from "@/components/motion-ui";
import { getCatalog } from "@/modules/catalog/server/queries";
import { buildSearchOptions } from "../preview-options";
import { SearchInput } from "./search-input";

export async function SearchBox() {
  const searchOptions = buildSearchOptions(await getCatalog());
  return (
    <Form action="/szukaj" className="hero-search" role="search">
      <label htmlFor="home-query">Nazwa perfum, nuta lub okazja</label>
      <div className="hero-search-row">
        <SearchInput
          id="home-query"
          name="q"
          options={searchOptions}
          home
          placeholder="np. bergamotka"
        />
        <ActionButton type="submit" className="button button-primary">
          Szukaj
        </ActionButton>
      </div>
    </Form>
  );
}
