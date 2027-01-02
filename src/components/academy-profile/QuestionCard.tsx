/** One question of the join-request form as a dark card: move it, make it required or not, remove it. */

import type { ReactElement } from "react";

import type { JoinRequestField } from "../../api/joinRequestApi";
import { DANGER_BUTTON_CLASS, GLASS_CARD_CLASS, OUTLINE_BUTTON_CLASS } from "../ui/darkStyles";

/** The ids of a question's buttons, for putting the focus back after an action. */
export function questionButtonIds(fieldId: number): { up: string; down: string; required: string } {
  return { up: `question-${fieldId}-up`, down: `question-${fieldId}-down`, required: `question-${fieldId}-required` };
}

interface QuestionCardProps {
  field: JoinRequestField;
  isFirst: boolean;
  isLast: boolean;
  isBusy: boolean;
  onMove: (direction: "up" | "down") => void;
  onToggleRequired: () => void;
  onRemove: () => void;
}

/**
 * The question, then ▲ ▼, Required / Optional and remove.
 *
 * @param props - The question, its place in the list, whether the list is busy, and the actions.
 * @returns The list item.
 */
export function QuestionCard({
  field,
  isFirst,
  isLast,
  isBusy,
  onMove,
  onToggleRequired,
  onRemove,
}: QuestionCardProps): ReactElement {
  const ids = questionButtonIds(field.id);
  const requirement = field.required ? "Required" : "Optional";
  // The buttons repeat on every card, so their spoken names say which question they act on.
  const name = `'${field.label}'`;
  return (
    <li className={`flex flex-col gap-3 ${GLASS_CARD_CLASS}`}>
      <p dir="auto" className="text-lg font-bold [overflow-wrap:anywhere]">
        {field.label}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          id={ids.up}
          type="button"
          aria-label={`Move ${name} up`}
          disabled={isBusy || isFirst}
          onClick={() => onMove("up")}
          className={`min-w-11 px-4! ${OUTLINE_BUTTON_CLASS}`}
        >
          ▲
        </button>
        <button
          id={ids.down}
          type="button"
          aria-label={`Move ${name} down`}
          disabled={isBusy || isLast}
          onClick={() => onMove("down")}
          className={`min-w-11 px-4! ${OUTLINE_BUTTON_CLASS}`}
        >
          ▼
        </button>
        <button
          id={ids.required}
          type="button"
          aria-label={`${requirement}: ${name}`}
          disabled={isBusy}
          onClick={onToggleRequired}
          className={OUTLINE_BUTTON_CLASS}
        >
          {requirement}
        </button>
        <button
          type="button"
          aria-label={`Remove ${name}`}
          disabled={isBusy}
          onClick={onRemove}
          className={`ms-auto min-w-11 px-4! text-xl! ${DANGER_BUTTON_CLASS}`}
        >
          &times;
        </button>
      </div>
    </li>
  );
}
