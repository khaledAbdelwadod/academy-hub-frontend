/** Names written one after another, each keeping its own text direction. */

import { Fragment } from "react";
import type { ReactElement } from "react";

/**
 * The names, separated by commas. Each is isolated, so the punctuation of an English name stays with it on a
 * right-to-left page.
 *
 * @param props - The names, in the order to show them.
 * @returns The names as inline text.
 */
export function NameList({ names }: { names: string[] }): ReactElement {
  return (
    <>
      {names.map((name, index) => (
        // The list is only ever shown, never edited, and two people may share a name: the place is the key.
        <Fragment key={index}>
          {index > 0 && ", "}
          <bdi>{name}</bdi>
        </Fragment>
      ))}
    </>
  );
}
