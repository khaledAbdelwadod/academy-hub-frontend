/** The join request to one academy: its questions, the answers typed, and sending them. */

import { useCallback, useEffect, useState } from "react";

import { JoinRequestError, listJoinRequestFields, submitJoinRequest } from "../api/joinRequestApi";
import type { JoinRequestField } from "../api/joinRequestApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

export type JoinFieldsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; fields: JoinRequestField[] };

export type JoinSendState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "failed"; message: string };

export interface JoinRequestForm {
  questions: JoinFieldsState;
  /** Load the questions again; a form already on screen stays meanwhile. */
  retry: () => void;
  answers: Readonly<Record<string, string>>;
  setAnswer: (fieldId: number, value: string) => void;
  /** The required question left blank at the last attempt, or null. */
  missingField: JoinRequestField | null;
  sending: JoinSendState;
  /** Send, unless a required answer is missing: then nothing is sent and that question is returned. */
  send: () => JoinRequestField | null;
}

interface JoinRequestListeners {
  onSent: () => void;
  /** The server did not take it; what the page shows about this person may be out of date. */
  onRefused: () => void;
}

/** The academy's questions, and how to ask for them again. */
function useJoinFields(subdomain: string): { questions: JoinFieldsState; retry: () => void } {
  const [questions, setQuestions] = useState<JoinFieldsState>({ status: "loading" });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load(): Promise<void> {
      try {
        const fields = await listJoinRequestFields(subdomain);
        if (!cancelled) setQuestions({ status: "ready", fields });
      } catch (error) {
        logger.error("Failed to load the join questions", {
          subdomain,
          error: toErrorMessage(error, "unknown"),
        });
        // A failed reload keeps the form on screen.
        if (!cancelled) {
          setQuestions((current) => (current.status === "ready" ? current : { status: "error" }));
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [subdomain, version]);

  const retry = useCallback(() => {
    setQuestions((current) => (current.status === "error" ? { status: "loading" } : current));
    setVersion((current) => current + 1);
  }, []);

  return { questions, retry };
}

/**
 * The state of the join request form.
 *
 * @param subdomain - The academy's subdomain.
 * @param listeners - Called when the request was stored, or was refused.
 * @returns The questions, answers and sending.
 */
export function useJoinRequest(subdomain: string, { onSent, onRefused }: JoinRequestListeners): JoinRequestForm {
  const { questions, retry } = useJoinFields(subdomain);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [missingField, setMissingField] = useState<JoinRequestField | null>(null);
  const [sending, setSending] = useState<JoinSendState>({ status: "idle" });

  async function submit(fields: JoinRequestField[]): Promise<void> {
    setSending({ status: "sending" });
    // Only the questions still asked: the server refuses an answer to one the manager has since removed.
    const ids = new Set(fields.map((field) => String(field.id)));
    const asked = Object.fromEntries(Object.entries(answers).filter(([id]) => ids.has(id)));
    try {
      await submitJoinRequest(subdomain, asked);
      logger.info("Join request sent", { subdomain });
      onSent();
    } catch (error) {
      // Only the API's own errors carry text fit to show.
      const message = error instanceof JoinRequestError ? error.message : "Could not send your request.";
      logger.error("Join request failed", { subdomain, error: message });
      setSending({ status: "failed", message });
      // The refusal can mean the questions have changed, or how the person stands.
      retry();
      onRefused();
    }
  }

  function send(): JoinRequestField | null {
    const fields = questions.status === "ready" ? questions.fields : [];
    const missing = fields.find((field) => field.required && !answers[String(field.id)]?.trim()) ?? null;
    setMissingField(missing);
    if (!missing) void submit(fields);
    return missing;
  }

  function setAnswer(fieldId: number, value: string): void {
    setAnswers((current) => ({ ...current, [String(fieldId)]: value }));
    if (missingField?.id === fieldId) setMissingField(null);
  }

  return { questions, retry, answers, setAnswer, missingField, sending, send };
}
