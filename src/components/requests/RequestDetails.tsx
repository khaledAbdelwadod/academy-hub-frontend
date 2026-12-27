/** The small grey facts on a request's card: when it was sent, and the applicant's gender and birth date. */

import type { ReactElement } from "react";

import type { ManagerMembershipRequestRow } from "../../api/managerMembershipRequestsApi";
import { parseDateKey } from "../../utils/calendarDates";
import { ageInYears, formatTimeAgo } from "../../utils/elapsedTime";
import { formatGender } from "../../utils/gender";

const LINE_CLASS = "px-1 text-xs text-white/70";

/**
 * How long ago the request was sent; the exact date and time show on hover.
 *
 * @param props - The request's ISO date and time.
 * @returns The line.
 */
export function RequestedWhen({ joinedAt }: { joinedAt: string }): ReactElement {
  return (
    <p className={LINE_CLASS}>
      <time dateTime={joinedAt} title={new Date(joinedAt).toLocaleString()}>
        <bdi>Requested {formatTimeAgo(joinedAt)}</bdi>
      </time>
    </p>
  );
}

type ApplicantFactsProps = Pick<ManagerMembershipRequestRow, "gender" | "date_of_birth">;

/**
 * The gender and the birth date with the age, on one line that wraps. Whatever is not recorded is left out.
 *
 * @param props - The applicant's gender and birth date, either of which may be empty.
 * @returns The line.
 */
export function ApplicantFacts({ gender, date_of_birth: birthDate }: ApplicantFactsProps): ReactElement {
  return (
    <p className={`flex flex-wrap gap-x-3 ${LINE_CLASS}`}>
      {gender && <span>{formatGender(gender)}</span>}
      {birthDate && (
        <bdi>
          Born {parseDateKey(birthDate).toLocaleDateString()} ({ageInYears(birthDate)} years)
        </bdi>
      )}
    </p>
  );
}
