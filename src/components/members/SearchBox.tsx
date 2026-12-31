/** The round search box of a card list, with its clear button. */

import { useRef } from "react";
import type { ReactElement } from "react";

import { DARK_FOCUS_RING_CLASS, DARK_GLASS_FILL_CLASS } from "../ui/darkGlass";

interface SearchBoxProps {
  id: string;
  /** The field's name, shown as its placeholder and read by screen readers. */
  label: string;
  term: string;
  onTermChange: (term: string) => void;
}

/**
 * The search box. It fills the width its flex row leaves it.
 *
 * @param props - The field's id and name, the typed text, and what typing does.
 * @returns The search landmark.
 */
export function SearchBox({ id, label, term, onTermChange }: SearchBoxProps): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleClear(): void {
    onTermChange("");
    inputRef.current?.focus();
  }

  return (
    <div role="search" className="relative min-w-0 flex-1">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="search"
        // The longest search the server accepts.
        maxLength={100}
        value={term}
        onChange={(event) => onTermChange(event.target.value)}
        placeholder={label}
        autoComplete="off"
        className={`h-12 w-full rounded-full border border-white/25 pe-12 ps-5 text-base text-white placeholder:text-white/60 focus:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 [&::-webkit-search-cancel-button]:hidden ${DARK_GLASS_FILL_CLASS}`}
      />
      {term !== "" && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={handleClear}
          className={`absolute end-1 top-0.5 flex size-11 items-center justify-center rounded-full text-xl text-white/70 hover:bg-white/10 hover:text-white ${DARK_FOCUS_RING_CLASS}`}
        >
          &times;
        </button>
      )}
    </div>
  );
}
