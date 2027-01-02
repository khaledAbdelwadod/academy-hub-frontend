/** The round search box where it sits inside a form, which Enter in it must not send. */

import type { ReactElement } from "react";

import { SearchBox } from "../members";

interface InFormSearchProps {
  id: string;
  label: string;
  term: string;
  onTermChange: (term: string) => void;
}

export function InFormSearch(props: InFormSearchProps): ReactElement {
  return (
    // Enter is held back in the field only; on "Clear search" it stays a press.
    <div
      className="flex"
      onKeyDown={(event) => {
        if (event.key === "Enter" && event.target instanceof HTMLInputElement) event.preventDefault();
      }}
    >
      <SearchBox {...props} />
    </div>
  );
}
