/** One team as a dark glass card: name, gender, coach, number of players and description. */

import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import type { Team } from "../../api/teamApi";
import { formatGender } from "../../utils/gender";
import { PageCardIcon } from "../cards/pageCardIcons";
import { PAGE_CARDS } from "../cards/cardCatalog";
import { CHIP_CLASS, PERSON_CARD_CLASS } from "../members";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { FadeInImage } from "../ui/FadeInImage";
import type { TeamLinkState } from "./teamLinkState";

/** The coach's round picture and name, or "No coach yet". */
function CoachLine({ coach, isEager }: Pick<Team, "coach"> & { isEager: boolean }): ReactElement {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {/* It is positioned, so it paints above the card's stretched link: taps must pass through to the link. */}
      <span className="pointer-events-none relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-black/40">
        {coach?.avatar ? (
          // The name is written beside the picture, so the picture needs no text of its own.
          <FadeInImage
            src={coach.avatar}
            alt=""
            isEager={isEager}
            frameClassName="absolute inset-0"
            className="size-full object-cover"
          />
        ) : (
          <PageCardIcon id="users" className="size-6 text-white/60" />
        )}
      </span>
      {coach ? (
        <p className="min-w-0 [overflow-wrap:anywhere]">
          <span className={`block text-xs ${DARK_MUTED_TEXT_CLASS}`}>Coach</span>
          <bdi className="font-bold">
            {coach.first_name} {coach.last_name}
          </bdi>
        </p>
      ) : (
        <p className={DARK_MUTED_TEXT_CLASS}>No coach yet</p>
      )}
    </div>
  );
}

interface TeamCardProps {
  team: Team;
  /** True for a card at the top of the list, whose picture loads at once. */
  isEager: boolean;
}

/**
 * The card; all of it opens the team's page. Only the name is the link's text, stretched over the card.
 *
 * @param props - The team and whether to load the coach's picture at once.
 * @returns The list item.
 */
export function TeamCard({ team, isEager }: TeamCardProps): ReactElement {
  const linkState: TeamLinkState = { fromTeams: true };

  return (
    <li className="flex min-w-0">
      <article
        className={`relative flex flex-col gap-3 p-4 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-white ${PERSON_CARD_CLASS}`}
      >
        <div className="flex items-start justify-between gap-2">
          <h2 className="min-w-0 text-lg font-bold leading-6 [overflow-wrap:anywhere]">
            <Link
              to={`${PAGE_CARDS.teams.path}/${team.id}`}
              state={linkState}
              className="outline-none after:absolute after:inset-0"
            >
              <bdi>{team.name}</bdi>
            </Link>
          </h2>
          {team.gender && (
            <span className={`${CHIP_CLASS} shrink-0 border-white/15 bg-white/10 text-white/80`}>
              {formatGender(team.gender)}
            </span>
          )}
        </div>
        <CoachLine coach={team.coach} isEager={isEager} />
        <p className="text-sm font-bold">
          {team.player_count} {team.player_count === 1 ? "player" : "players"}
        </p>
        {team.description && (
          <p
            dir="auto"
            className={`whitespace-pre-line text-sm [overflow-wrap:anywhere] ${DARK_MUTED_TEXT_CLASS}`}
          >
            {team.description}
          </p>
        )}
      </article>
    </li>
  );
}
