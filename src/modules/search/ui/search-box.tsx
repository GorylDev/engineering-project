import Form from "next/form";
import { ActionButton } from "@/components/motion-ui";
import { searchOptions } from "../preview-options";
import { SearchInput } from "./search-input";

export function SearchBox() {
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
