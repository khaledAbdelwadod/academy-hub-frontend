/** The content of the Academies window: the first few logos. It sits inside the window's link. */

import type { ReactElement } from "react";

import { useDirectoryList } from "../../hooks/useDirectoryList";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { AcademyLogo } from "./AcademyLogo";

const PREVIEW_COUNT = 6;
/** Three in a row, so six make two even rows. */
const GRID_CLASS = "my-auto grid shrink-0 grid-cols-3 gap-3 py-3";

/**
 * The logos, built from spans because they are read as part of the link's name.
 *
 * @returns The logos, placeholders, or a line when there are none or they could not be loaded.
 */
export function DirectoryPreview(): ReactElement {
  const { state } = useDirectoryList("");

  if (state.status === "loading") {
    return (
      <span aria-hidden="true" className={GRID_CLASS}>
        {Array.from({ length: PREVIEW_COUNT }, (_, index) => (
          <span key={index} className="size-12 rounded-xl bg-white/10 motion-safe:animate-pulse" />
        ))}
      </span>
    );
  }

  if (state.status === "error" || state.items.length === 0) {
    return (
      <span className={`my-auto text-center ${DARK_MUTED_TEXT_CLASS}`}>
        {state.status === "error" ? "Could not load academies." : "No academies yet"}{" "}
      </span>
    );
  }

  return (
    <span aria-hidden="true" className={GRID_CLASS}>
      {state.items.slice(0, PREVIEW_COUNT).map((academy) => (
        <AcademyLogo key={academy.id} name={academy.name} logo={academy.logo} />
      ))}
    </span>
  );
}
