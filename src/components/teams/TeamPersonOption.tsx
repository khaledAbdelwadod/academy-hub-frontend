/** One row of a team form picker: a checkbox or radio with the person's picture and name. */

import type { ReactElement, ReactNode } from "react";

import type { TeamPerson } from "../../api/teamOptionsApi";
import { MEMBER_STATUS_LABELS } from "../../utils/memberLabels";
import { PageCardIcon } from "../cards/pageCardIcons";
import { CHIP_CLASS, STATUS_CHIP_CLASSES } from "../members";
import { FadeInImage } from "../ui/FadeInImage";

interface OptionRowProps {
  type: "checkbox" | "radio";
  /** The radio group's name. */
  name: string;
  isChosen: boolean;
  onChange: (isChosen: boolean) => void;
  children: ReactNode;
}

/** The label around a control, which makes the whole row tappable. */
export function OptionRow({
  type,
  name,
  isChosen,
  onChange,
  children,
}: OptionRowProps): ReactElement {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm text-white hover:bg-white/10 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-white">
      <input
        type={type}
        name={name}
        checked={isChosen}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 shrink-0 accent-mint"
      />
      {children}
    </label>
  );
}

interface TeamPersonOptionProps extends Omit<OptionRowProps, "children"> {
  person: TeamPerson;
}

/**
 * A person to choose. Someone who is not active carries their status.
 *
 * @param props - The person, the control's kind and group, whether chosen and what choosing does.
 * @returns The row.
 */
export function TeamPersonOption({ person, ...control }: TeamPersonOptionProps): ReactElement {
  const { status } = person;

  return (
    <OptionRow {...control}>
      <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-black/40">
        {person.avatar ? (
          <FadeInImage
            src={person.avatar}
            alt=""
            frameClassName="absolute inset-0"
            className="size-full object-cover"
          />
        ) : (
          <PageCardIcon id="users" className="size-5 text-white/60" />
        )}
      </span>
      <bdi className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        {person.first_name} {person.last_name}
      </bdi>
      {status && status !== "active" && (
        <span className={`${CHIP_CLASS} shrink-0 ${STATUS_CHIP_CLASSES[status]}`}>
          {MEMBER_STATUS_LABELS[status]}
        </span>
      )}
    </OptionRow>
  );
}
