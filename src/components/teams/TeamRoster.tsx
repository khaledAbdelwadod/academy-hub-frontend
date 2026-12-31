/** A team's people as cards in the Members style: the coach's card, then one card per player. */

import type { ReactElement, ReactNode } from "react";

import type { TeamDetail, TeamMemberCard } from "../../api/teamApi";
import { MEMBER_ROLE_LABELS, MEMBER_STATUS_LABELS } from "../../utils/memberLabels";
import {
  CHIP_CLASS,
  EAGER_CARD_COUNT,
  MemberContacts,
  PERSON_CARD_CLASS,
  PersonCardSummary,
  STATUS_CHIP_CLASSES,
} from "../members";
import { DARK_GLASS_CLASS } from "../ui/darkGlass";

const GRID_CLASS = "grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3";

interface PersonProps {
  person: TeamMemberCard;
  isEager: boolean;
}

interface SectionProps {
  title: string;
  /** The line shown when there are no cards. */
  empty: string;
  children: ReactNode[];
}

/** The picture; beside it the name, role, a status label when not active, phone and email. */
function TeamPersonCard({ person, isEager }: PersonProps): ReactElement {
  return (
    <li className="flex min-w-0">
      <article className={`flex ${PERSON_CARD_CLASS}`}>
        <PersonCardSummary avatar={person.avatar} isEager={isEager}>
          <div className="flex flex-col gap-1 px-1">
            <h3 className="text-base font-bold leading-6 [overflow-wrap:anywhere] sm:text-lg">
              <bdi>
                {person.first_name} {person.last_name}
              </bdi>
            </h3>
            <p className="flex flex-wrap gap-1">
              <span className={`${CHIP_CLASS} border-white/15 bg-white/10 text-white/80`}>
                {MEMBER_ROLE_LABELS[person.role]}
              </span>
              {person.status !== "active" && (
                <span className={`${CHIP_CLASS} ${STATUS_CHIP_CLASSES[person.status]}`}>
                  {MEMBER_STATUS_LABELS[person.status]}
                </span>
              )}
            </p>
          </div>
          <MemberContacts
            phone={person.phone}
            email={person.email}
            asText={person.details_hidden}
          />
        </PersonCardSummary>
      </article>
    </li>
  );
}

/** A heading for screen readers, then the cards or the line saying there are none. */
function Section({ title, empty, children }: SectionProps): ReactElement {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="sr-only">{title}</h2>
      {children.length === 0 ? (
        <p className={`rounded-[22px] px-4 py-8 text-center text-white ${DARK_GLASS_CLASS}`}>
          {empty}
        </p>
      ) : (
        <ul role="list" aria-label={title} className={GRID_CLASS}>
          {children}
        </ul>
      )}
    </section>
  );
}

/**
 * The coach and the players of one team.
 *
 * @param props - The team.
 * @returns The two lists.
 */
export function TeamRoster({ team }: { team: TeamDetail }): ReactElement {
  const { coach, players } = team;

  return (
    <>
      <Section title="Coach" empty="No coach yet">
        {coach ? [<TeamPersonCard key={coach.id} person={coach} isEager />] : []}
      </Section>
      <Section title="Players" empty="No players yet">
        {players.map((player, index) => (
          <TeamPersonCard key={player.id} person={player} isEager={index < EAGER_CARD_COUNT} />
        ))}
      </Section>
    </>
  );
}
