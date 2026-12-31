/** A searchable list to choose the team's coach (one, or none) or its players (any number). */

import { useState } from "react";
import type { KeyboardEvent, ReactElement } from "react";

import type { TeamPerson, TeamRole } from "../../api/teamOptionsApi";
import { useTeamOptions } from "../../hooks/useTeamOptions";
import { LoadMore, SearchBox } from "../members";
import {
  DARK_ERROR_TEXT_CLASS,
  DARK_GLASS_CLASS,
  DARK_LABEL_CLASS,
  DARK_MUTED_TEXT_CLASS,
} from "../ui/darkGlass";
import { SmallButton } from "../ui/SmallButton";
import { OptionRow, TeamPersonOption } from "./TeamPersonOption";

const WORDS = {
  coach: { title: "Coach", plural: "coaches", search: "Search coaches" },
  player: { title: "Players", plural: "players", search: "Search players" },
} as const;

/** Whether every word of the search is in the person's name, as the server matches. */
function matches(person: TeamPerson, term: string): boolean {
  const name = `${person.first_name} ${person.last_name}`.toLowerCase();
  return term
    .toLowerCase()
    .split(/\s+/)
    .every((word) => name.includes(word));
}

/** Enter in the search box must not save the whole form. */
function keepEnter(event: KeyboardEvent): void {
  if (event.key === "Enter" && event.target instanceof HTMLInputElement) event.preventDefault();
}

interface TeamPeoplePickerProps {
  subdomain: string;
  role: TeamRole;
  /** The people on the team when the form opened: always listed first, whatever their status. */
  initial: TeamPerson[];
  chosen: ReadonlyMap<number, TeamPerson>;
  /** For coaches the form keeps only the last one chosen. */
  onChoose: (person: TeamPerson, isChosen: boolean) => void;
  /** Given for the coach, which is a single choice with "No coach". */
  onChooseNone?: () => void;
  hint?: string;
  error: string | undefined;
}

/**
 * The search box and the list. Above the search results are the people the team had and anyone chosen
 * who is not among the results, so every choice stays in sight and ticking a box moves nothing.
 *
 * @param props - The academy, which people, the current choice and how to change it.
 * @returns The fieldset.
 */
export function TeamPeoplePicker(props: TeamPeoplePickerProps): ReactElement {
  const { subdomain, role, initial, chosen, onChoose, onChooseNone, hint, error } = props;
  const [term, setTerm] = useState("");
  const { state, isUpdating, loadMore, retry } = useTeamOptions(subdomain, role, term);
  const words = WORDS[role];
  const search = term.trim();

  const found = state.status === "ready" ? state.items : [];
  const initialIds = new Set(initial.map((person) => person.id));
  const foundIds = new Set(found.map((person) => person.id));
  const added = [...chosen.values()].filter(
    (person) => !initialIds.has(person.id) && !foundIds.has(person.id),
  );
  const shown = [
    ...[...initial, ...added].filter((person) => matches(person, search)),
    ...found.filter((person) => !initialIds.has(person.id)),
  ];
  const type = onChooseNone ? "radio" : "checkbox";
  const heading = onChooseNone ? words.title : `${words.title} (${chosen.size} selected)`;

  return (
    <fieldset
      className={`flex min-w-0 flex-col gap-2 rounded-[22px] p-4 ${DARK_GLASS_CLASS}`}
      onKeyDown={keepEnter}
    >
      {/* A visible legend would sit on the box's border, so it is read only and drawn again below. */}
      <legend className="sr-only">{heading}</legend>
      <p
        aria-hidden="true"
        className={`text-xs font-bold uppercase tracking-wider ${DARK_LABEL_CLASS}`}
      >
        {heading}
      </p>
      <div className="flex">
        <SearchBox
          id={`team-${role}-search`}
          label={words.search}
          term={term}
          onTermChange={setTerm}
        />
      </div>

      <div
        data-scroll-root
        aria-busy={isUpdating}
        className={`-mx-1 flex max-h-72 flex-col overflow-y-auto p-1 ${isUpdating ? "opacity-60" : ""}`}
      >
        {onChooseNone && !search && (
          <OptionRow
            type="radio"
            name="team-coach"
            isChosen={chosen.size === 0}
            onChange={onChooseNone}
          >
            No coach
          </OptionRow>
        )}
        {shown.map((person) => (
          <TeamPersonOption
            key={person.id}
            type={type}
            name={`team-${role}`}
            person={person}
            isChosen={chosen.has(person.id)}
            onChange={(isChosen) => onChoose(person, isChosen)}
          />
        ))}
        {state.status === "loading" && (
          <p role="status" className={`py-2 text-center text-sm ${DARK_MUTED_TEXT_CLASS}`}>
            Loading {words.plural}…
          </p>
        )}
        {state.status === "error" && (
          <div role="alert" className="flex flex-col items-center gap-2 py-2">
            <p className={DARK_ERROR_TEXT_CLASS}>{state.message}</p>
            <SmallButton type="button" variant="dark" onClick={retry}>
              Try again
            </SmallButton>
          </div>
        )}
        {state.status === "ready" && !isUpdating && shown.length === 0 && (
          <p role="status" className={`py-2 text-center text-sm ${DARK_MUTED_TEXT_CLASS}`}>
            {search
              ? `No ${words.plural} match.`
              : `No active ${words.plural} at this academy yet.`}
          </p>
        )}
        {state.status === "ready" && state.next && !isUpdating && (
          <LoadMore
            noun={words.plural}
            hasFailed={state.more === "error"}
            errorMessage={state.moreErrorMessage}
            onLoadMore={loadMore}
          />
        )}
      </div>

      {hint && <p className={`text-xs ${DARK_MUTED_TEXT_CLASS}`}>{hint}</p>}
      {error && (
        <p role="alert" className={DARK_ERROR_TEXT_CLASS}>
          {error}
        </p>
      )}
    </fieldset>
  );
}
