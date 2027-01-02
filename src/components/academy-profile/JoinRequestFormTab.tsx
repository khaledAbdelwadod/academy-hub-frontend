/** The Academy Profile "Join form" tab: the questions a would-be member must answer, edited here. */

import { useState } from "react";
import type { ReactElement } from "react";

import type { JoinRequestField } from "../../api/joinRequestApi";
import {
  createJoinRequestField,
  deleteJoinRequestField,
  listJoinRequestFields,
  updateJoinRequestField,
} from "../../api/joinRequestApi";
import { useListAction } from "../../hooks/useListAction";
import { useReloadableList } from "../../hooks/useReloadableList";
import { AddButton } from "../ui/AddButton";
import { DARK_ERROR_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { GLASS_CARD_CLASS } from "../ui/darkStyles";
import { ErrorBox, LoadingCards } from "../ui/DarkStatus";
import { QuestionCard, questionButtonIds } from "./QuestionCard";
import { QuestionDialog } from "./QuestionDialog";

const ADD_ID = "add-question";

function fieldCountLabel(total: number): string {
  return total > 0 ? `${total} field${total === 1 ? "" : "s"}` : "No questions";
}

/** What the form is for, and what it never needs to ask. */
function Explanation(): ReactElement {
  return (
    <div className={`flex flex-col gap-2 text-sm ${GLASS_CARD_CLASS}`}>
      <p className={DARK_MUTED_TEXT_CLASS}>
        Anyone who isn&apos;t a member can ask to join your academy. The questions you add here are shown when they
        send their request; with no questions, the request is sent without any.
      </p>
      <p className={DARK_MUTED_TEXT_CLASS}>
        Name, email, phone, and date of birth are pulled automatically from the applicant&apos;s account - no need to
        add fields for those, they&apos;ll already show up in Membership Requests.
      </p>
    </div>
  );
}

/**
 * The explanations, the count, "+ Question" and one card per question.
 *
 * @param props - The academy's subdomain.
 * @returns The tab's content.
 */
export function JoinRequestFormTab({ subdomain }: { subdomain: string }): ReactElement {
  const { state, reload, retry } = useReloadableList(listJoinRequestFields, subdomain, "Could not load the form.");
  const { isBusy, error, showError, run } = useListAction(reload);
  const [isAdding, setIsAdding] = useState(false);
  const fields = state.status === "ready" ? [...state.items].sort((a, b) => a.order - b.order) : [];

  /** Swap places with the question above or below. */
  function handleMove(index: number, direction: "up" | "down"): void {
    const field = fields[index];
    const neighbor = fields[direction === "up" ? index - 1 : index + 1];
    if (!field || !neighbor) return;

    const ids = questionButtonIds(field.id);
    run(
      async () => {
        // Both are let finish before the list is loaded again, so it shows what the server really holds.
        const results = await Promise.allSettled([
          updateJoinRequestField(subdomain, field.id, { order: neighbor.order }),
          updateJoinRequestField(subdomain, neighbor.id, { order: field.order }),
        ]);
        const failed = results.find((result) => result.status === "rejected");
        if (failed) throw failed.reason;
      },
      "Could not reorder that field.",
      direction === "up" ? [ids.up, ids.down] : [ids.down, ids.up],
    );
  }

  function handleToggleRequired(field: JoinRequestField): void {
    run(
      () => updateJoinRequestField(subdomain, field.id, { required: !field.required }),
      "Could not update that field.",
      [questionButtonIds(field.id).required],
    );
  }

  function handleRemove(field: JoinRequestField): void {
    if (!window.confirm(`Remove "${field.label}" from the join-request form?`)) return;
    run(() => deleteJoinRequestField(subdomain, field.id), "Could not remove that field.", [ADD_ID]);
  }

  /** Resolves once the list shows the new question, so the window closes onto it. */
  function handleAdd(label: string, required: boolean): Promise<void> {
    const order = fields.length > 0 ? Math.max(...fields.map((field) => field.order)) + 1 : 1;
    return createJoinRequestField(subdomain, { label, required, order }).then(reload);
  }

  return (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-4">
      <Explanation />

      {state.status === "loading" && <LoadingCards label="Loading the form…" />}
      {state.status === "error" && <ErrorBox message={state.message} onRetry={retry} />}
      {state.status === "ready" && (
        <div className="flex items-center justify-between gap-3">
          <p className="rounded-full bg-neutral-950/75 px-3 py-1 text-xs font-bold uppercase text-white">
            <bdi>{fieldCountLabel(fields.length)}</bdi>
          </p>
          <AddButton id={ADD_ID} label="New question" onClick={() => setIsAdding(true)}>
            Question
          </AddButton>
        </div>
      )}

      {error && (
        <p role="alert" className={DARK_ERROR_CLASS}>
          {error}
        </p>
      )}

      {state.status === "ready" && fields.length === 0 && (
        <p className={`text-center ${GLASS_CARD_CLASS} py-8`}>No questions yet - requests are sent without any.</p>
      )}
      {fields.length > 0 && (
        <ul role="list" aria-label="Questions" aria-busy={isBusy} className="flex flex-col gap-3">
          {fields.map((field, index) => (
            <QuestionCard
              key={field.id}
              field={field}
              isFirst={index === 0}
              isLast={index === fields.length - 1}
              isBusy={isBusy}
              onMove={(direction) => handleMove(index, direction)}
              onToggleRequired={() => handleToggleRequired(field)}
              onRemove={() => handleRemove(field)}
            />
          ))}
        </ul>
      )}

      {isAdding && (
        <QuestionDialog onSave={handleAdd} onClose={() => setIsAdding(false)} onLateFailure={showError} />
      )}
    </div>
  );
}
