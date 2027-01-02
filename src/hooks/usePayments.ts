/** One subscription's payments: loading them, recording one and removing one. Shared by the Payments page and window. */

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import type { Payment } from "../api/paymentApi";
import { createPaymentsClient } from "../api/paymentApi";
import type { Subscription } from "../api/subscriptionApi";
import { toDateKey } from "../utils/calendarDates";
import { logger } from "../utils/logger";
import { coveredUntil, formatDay } from "../utils/subscriptionFormat";

type FormState = { status: "idle" } | { status: "saving" } | { status: "error"; message: string };

/** Why a payment can't be recorded right now, or null when it can. */
function blockedReason(subscription: Subscription, paymentCount: number): string | null {
  if (subscription.status === "ended") return "This subscription has ended.";
  if (subscription.billing_type === "") return "The player hasn't chosen monthly or yearly yet.";
  if (subscription.billing_type === "one_time" && paymentCount > 0) return "This one-time plan is already paid.";
  return null;
}

/** What `usePayments` gives the window or page that draws it. */
export interface PaymentsForm {
  current: Subscription;
  /** Null until the history has loaded. */
  payments: Payment[] | null;
  loadError: string | null;
  retryLoad: () => void;
  formState: FormState;
  isRecurring: boolean;
  /** Why a payment can't be recorded, or null when it can. */
  reason: string | null;
  /** The days the payment being typed would cover. */
  coverage: string | null;
  amount: string;
  setAmount: (amount: string) => void;
  paidOn: string;
  setPaidOn: (paidOn: string) => void;
  periodStart: string;
  setPeriodStart: (periodStart: string) => void;
  note: string;
  setNote: (note: string) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
  handleRemove: (payment: Payment) => void;
}

/**
 * Keep a subscription's payments and the fields of the next one.
 *
 * @param subscription - The subscription as it was when opened.
 * @param paymentsPath - Its payments endpoint, e.g. "/api/academies/x/subscriptions/12/payments/".
 * @param onChanged - Called with the subscription's new status after a payment is recorded or removed.
 * @returns The current subscription, the history, the form's fields and the two actions.
 */
export function usePayments(
  subscription: Subscription,
  paymentsPath: string,
  onChanged: (updated: Subscription) => void,
): PaymentsForm {
  const client = useMemo(() => createPaymentsClient(paymentsPath), [paymentsPath]);
  const today = toDateKey(new Date());
  const [current, setCurrent] = useState(subscription);
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [amount, setAmount] = useState(subscription.price ?? "");
  const [paidOn, setPaidOn] = useState(today);
  const [periodStart, setPeriodStart] = useState(subscription.next_period_start ?? today);
  const [note, setNote] = useState("");
  const [formState, setFormState] = useState<FormState>({ status: "idle" });

  useEffect(() => {
    let cancelled = false;
    client
      .list()
      .then((list) => {
        if (!cancelled) setPayments(list);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : "Could not load the payments.";
        logger.error("Failed to load payments", { error: message });
        setLoadError(message);
      });
    return () => {
      cancelled = true;
    };
  }, [client, attempt]);

  const isRecurring = current.billing_type === "recurring";
  const reason = payments === null ? null : blockedReason(current, payments.length);
  const coverage =
    isRecurring && periodStart && current.interval_unit
      ? `${formatDay(periodStart)} – ${formatDay(coveredUntil(periodStart, current.interval_count ?? 1, current.interval_unit))}`
      : null;

  function retryLoad(): void {
    setLoadError(null);
    setAttempt((value) => value + 1);
  }

  /** Take the subscription's new status and re-seed the form with sensible defaults for the next payment. */
  function applyUpdate(updated: Subscription): void {
    setCurrent(updated);
    setAmount(updated.price ?? "");
    setPeriodStart(updated.next_period_start ?? today);
    setNote("");
    onChanged(updated);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setFormState({ status: "saving" });
    client
      .record({ amount, paid_on: paidOn, ...(isRecurring ? { period_start: periodStart } : {}), note: note.trim() })
      .then((result) => {
        setPayments((list) => [result.payment, ...(list ?? [])]);
        applyUpdate(result.subscription);
        setFormState({ status: "idle" });
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : "Could not record that payment.";
        logger.error("Failed to record payment", { error: message });
        setFormState({ status: "error", message });
      });
  }

  function handleRemove(payment: Payment): void {
    if (!window.confirm("Remove this payment? The subscription's status will be recalculated.")) return;
    setFormState({ status: "idle" });
    client
      .remove(payment.id)
      .then((updated) => {
        setPayments((list) => (list ?? []).filter((item) => item.id !== payment.id));
        applyUpdate(updated);
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : "Could not remove that payment.";
        logger.error("Failed to remove payment", { error: message });
        setFormState({ status: "error", message });
      });
  }

  return {
    current,
    payments,
    loadError,
    retryLoad,
    formState,
    isRecurring,
    reason,
    coverage,
    amount,
    setAmount,
    paidOn,
    setPaidOn,
    periodStart,
    setPeriodStart,
    note,
    setNote,
    handleSubmit,
    handleRemove,
  };
}
