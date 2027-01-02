/** The box a non-member asks to join from: the academy's questions, if any, and "Send request". */

import { useRef } from "react";
import type { FormEvent, ReactElement } from "react";

import type { JoinRequestField } from "../../api/joinRequestApi";
import { useJoinRequest } from "../../hooks/useJoinRequest";
import type { JoinRequestForm } from "../../hooks/useJoinRequest";
import { DARK_ERROR_CLASS, DARK_ERROR_TEXT_CLASS } from "../ui/darkGlass";
import { FormField } from "../ui/FormField";
import { SmallButton } from "../ui/SmallButton";
import { BOX_CLASS, PRIMARY_BUTTON_CLASS } from "./actionStyles";

interface QuestionProps {
  field: JoinRequestField;
  form: JoinRequestForm;
}

/** The server refuses a longer answer. */
const MAX_ANSWER_LENGTH = 1000;

/** One question, with "Please answer" under it when it was required and left blank. */
function Question({ field, form }: QuestionProps): ReactElement {
  const id = `jr-${field.id}`;
  const isMissing = form.missingField?.id === field.id;
  return (
    <div className="flex flex-col gap-1">
      <FormField
        id={id}
        theme="glass"
        label={<bdi>{field.label}</bdi>}
        optional={!field.required}
        dir="auto"
        maxLength={MAX_ANSWER_LENGTH}
        aria-required={field.required}
        aria-invalid={isMissing}
        aria-describedby={isMissing ? `${id}-error` : undefined}
        value={form.answers[String(field.id)] ?? ""}
        onChange={(event) => form.setAnswer(field.id, event.target.value)}
      />
      {isMissing && (
        <p id={`${id}-error`} role="alert" className={DARK_ERROR_TEXT_CLASS}>
          Please answer: <bdi>{field.label}</bdi>
        </p>
      )}
    </div>
  );
}

interface JoinRequestBoxProps {
  subdomain: string;
  academyName: string;
  onSent: () => void;
  onRefused: () => void;
}

/**
 * The join request form.
 *
 * @param props - The academy, and what to do once the request is stored or refused.
 * @returns The box.
 */
export function JoinRequestBox({ subdomain, academyName, onSent, onRefused }: JoinRequestBoxProps): ReactElement {
  const form = useJoinRequest(subdomain, { onSent, onRefused });
  const formRef = useRef<HTMLFormElement>(null);
  const { questions, sending } = form;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const missing = form.send();
    if (missing) formRef.current?.querySelector<HTMLInputElement>(`#jr-${missing.id}`)?.focus();
  }

  if (questions.status === "loading") {
    return (
      <p role="status" className={`motion-safe:animate-pulse ${BOX_CLASS}`}>
        Loading…
      </p>
    );
  }

  if (questions.status === "error") {
    return (
      <div role="alert" className={`flex flex-col items-center gap-3 ${DARK_ERROR_CLASS}`}>
        <p>Could not load the join form.</p>
        <SmallButton variant="dark" onClick={form.retry}>
          Try again
        </SmallButton>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className={`flex flex-col gap-3 ${BOX_CLASS}`}>
      {questions.fields.length > 0 && (
        <h2 className="text-lg font-bold [overflow-wrap:anywhere]">
          Join <bdi>{academyName}</bdi>
        </h2>
      )}
      {questions.fields.map((field) => (
        <Question key={field.id} field={field} form={form} />
      ))}
      {sending.status === "failed" && (
        <p role="alert" className={`text-sm ${DARK_ERROR_CLASS}`}>
          {sending.message}
        </p>
      )}
      <div className="flex">
        <button type="submit" disabled={sending.status === "sending"} className={PRIMARY_BUTTON_CLASS}>
          {sending.status === "sending" ? "Sending…" : "Send request"}
        </button>
      </div>
    </form>
  );
}
