/** One team as a dark glass card: name and gender, the team's picture, coach, player count and description. */

import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import type { Team } from "../../api/teamApi";
import { formatGender } from "../../utils/gender";
import { CHIP_CLASS, PERSON_CARD_CLASS } from "../members";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { teamPath } from "./teamNavigation";
import type { TeamLinkState } from "./teamNavigation";
import { TeamPicture } from "./TeamPicture";

/** The coach's name, or "No coach yet". */
function CoachLine({ coach }: Pick<Team, "coach">): ReactElement {
  if (!coach) return <p className={DARK_MUTED_TEXT_CLASS}>No coach yet</p>;
  return (
    <p className="min-w-0 [overflow-wrap:anywhere]">
      <span className={`block text-xs ${DARK_MUTED_TEXT_CLASS}`}>Coach</span>
      <bdi className="font-bold">
        {coach.first_name} {coach.last_name}
      </bdi>
    </p>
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
 * @param props - The team and whether to load its picture at once.
 * @returns The list item.
 */
export function TeamCard({ team, isEager }: TeamCardProps): ReactElement {
  const linkState: TeamLinkState = { fromTeams: true };

  return (
    <li className="flex min-w-0">
      <article
        className={`relative flex flex-col has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-white ${PERSON_CARD_CLASS}`}
      >
        <div className="flex items-start justify-between gap-2 p-4">
          <h2 className="min-w-0 text-lg font-bold leading-6 [overflow-wrap:anywhere]">
            <Link
              to={teamPath(team.id)}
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
        <TeamPicture image={team.image} isEager={isEager} className="border-y border-white/10" />
        <div className="flex flex-col gap-2 p-4">
          <CoachLine coach={team.coach} />
          <p className="text-sm font-bold">
            {team.player_count} {team.player_count === 1 ? "player" : "players"}
          </p>
          {team.description && (
            <p
              dir="auto"
              className={`user-text whitespace-pre-line text-sm [overflow-wrap:anywhere] ${DARK_MUTED_TEXT_CLASS}`}
            >
              {team.description}
            </p>
          )}
        </div>
      </article>
    </li>
  );
}
