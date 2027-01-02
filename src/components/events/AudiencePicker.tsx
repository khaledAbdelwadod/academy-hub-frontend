/** Picks who an event is for: whole teams and/or individual members. */

import { useState } from "react";
import type { ReactElement } from "react";

import type { AudienceOptions } from "../../api/eventApi";
import { CheckRow } from "../ui/CheckRow";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { InFormSearch } from "../ui/InFormSearch";

interface AudiencePickerProps {
  options: AudienceOptions;
  selectedTeamIds: Set<number>;
  selectedMemberIds: Set<number>;
  onToggleTeam: (teamId: number) => void;
  onToggleMember: (membershipId: number) => void;
}

const HEADING_CLASS = "text-xs font-bold uppercase tracking-wider";
const LIST_CLASS = "flex flex-col gap-2 overflow-y-auto p-1";

export function AudiencePicker({
  options,
  selectedTeamIds,
  selectedMemberIds,
  onToggleTeam,
  onToggleMember,
}: AudiencePickerProps): ReactElement {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const visibleMembers = options.members.filter((member) =>
    `${member.first_name} ${member.last_name}`.toLowerCase().includes(normalizedQuery),
  );

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className={`mb-2 ${HEADING_CLASS}`}>Teams</legend>
        {options.teams.length === 0 && <p className={DARK_MUTED_TEXT_CLASS}>No teams available.</p>}
        <ul role="list" className={`max-h-56 ${LIST_CLASS}`}>
          {options.teams.map((team) => (
            <CheckRow
              key={team.id}
              name={team.name}
              isChecked={selectedTeamIds.has(team.id)}
              onToggle={() => onToggleTeam(team.id)}
            />
          ))}
        </ul>
      </fieldset>

      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className={`mb-2 ${HEADING_CLASS}`}>Individual members</legend>
        <InFormSearch id="event-member-search" label="Search by name" term={query} onTermChange={setQuery} />
        {visibleMembers.length === 0 && <p className={DARK_MUTED_TEXT_CLASS}>No members found.</p>}
        <ul role="list" className={`max-h-72 ${LIST_CLASS}`}>
          {visibleMembers.map((member) => (
            <CheckRow
              key={member.id}
              name={`${member.first_name} ${member.last_name}`}
              detail={member.role}
              isChecked={selectedMemberIds.has(member.id)}
              onToggle={() => onToggleMember(member.id)}
            />
          ))}
        </ul>
      </fieldset>
    </div>
  );
}
