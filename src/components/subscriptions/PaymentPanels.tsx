/** The Payments page's two panels: recording a payment, and the history. */

import type { ChangeEvent, ReactElement } from "react";

import type { PaymentsForm } from "../../hooks/usePayments";
import { paymentDetails, paymentPeriod } from "../../utils/subscriptionFormat";
import { DARK_ERROR_CLASS, DARK_MUTED_TEXT_CLASS, DARK_PANEL_CLASS } from "../ui/darkGlass";
import { FormField } from "../ui/FormField";
import { SavingDialog } from "../ui/SavingDialog";
import { DANGER_BUTTON_CLASS, GLASS_CARD_CLASS, MINT_BUTTON_CLASS } from "../ui/darkStyles";
import { ErrorBox } from "../ui/DarkStatus";

const HEADING_CLASS = "text-sm font-bold uppercase tracking-wider";

/** The record form, or the reason a payment can't be recorded. A failed save keeps what was typed. */
export function RecordPaymentPanel({ form }: { form: PaymentsForm }): ReactElement {
  const { reason, formState, coverage, amount } = form;
  const error = formState.status === "error" && (
    <p role="alert" className={DARK_ERROR_CLASS}>
      {formState.message}
    </p>
  );

  if (reason) {
    return (
      <>
        <p className={GLASS_CARD_CLASS}>{reason}</p>
        {error}
      </>
    );
  }

  const isSaving = formState.status === "saving";
  return (
    <form onSubmit={form.handleSubmit} className={`flex flex-col gap-3 ${GLASS_CARD_CLASS}`}>
      <h2 className={HEADING_CLASS}>Record a payment</h2>
      <FormField
        id="pay-amount"
        theme="glass"
        label="Amount"
        type="number"
        min="0"
        step="0.01"
        value={amount}
        onChange={(event: ChangeEvent<HTMLInputElement>) => form.setAmount(event.target.value)}
        required
      />
      <FormField
        id="pay-paid-on"
        theme="glass"
        label="Paid on"
        type="date"
        value={form.paidOn}
        onChange={(event: ChangeEvent<HTMLInputElement>) => form.setPaidOn(event.target.value)}
        required
      />
      {form.isRecurring && (
        <FormField
          id="pay-period-start"
          theme="glass"
          label="Covers from"
          type="date"
          value={form.periodStart}
          onChange={(event: ChangeEvent<HTMLInputElement>) => form.setPeriodStart(event.target.value)}
          required
        />
      )}
      <FormField
        id="pay-note"
        theme="glass"
        label="Note"
        optional
        placeholder="e.g. receipt number"
        value={form.note}
        onChange={(event: ChangeEvent<HTMLInputElement>) => form.setNote(event.target.value)}
      />
      {coverage && <p className={`text-sm ${DARK_MUTED_TEXT_CLASS}`}>This payment covers {coverage}.</p>}
      {error}
      <button type="submit" disabled={isSaving || amount === ""} className={MINT_BUTTON_CLASS}>
        {isSaving ? "Saving…" : "Record payment"}
      </button>
      {isSaving && <SavingDialog />}
    </form>
  );
}

/** Every payment recorded, each with "Remove". */
export function PaymentHistoryPanel({ form }: { form: PaymentsForm }): ReactElement {
  const { payments, loadError, current } = form;

  return (
    <section className={`flex flex-col gap-3 ${GLASS_CARD_CLASS}`}>
      <h2 className={HEADING_CLASS}>History</h2>
      {loadError && <ErrorBox message={loadError} onRetry={form.retryLoad} />}
      {payments === null && !loadError && (
        <>
          <p role="status" className="sr-only">
            Loading payments…
          </p>
          <div aria-hidden="true" className="h-20 rounded-2xl bg-white/10 motion-safe:animate-pulse" />
        </>
      )}
      {payments?.length === 0 && <p className={DARK_MUTED_TEXT_CLASS}>No payments recorded yet.</p>}
      {payments && payments.length > 0 && (
        <ul role="list" className="flex flex-col gap-2">
          {payments.map((payment) => (
            <li key={payment.id} className={`flex flex-wrap items-center gap-3 ${DARK_PANEL_CLASS}`}>
              <div className="min-w-40 flex-1">
                <p className="text-sm font-bold">{paymentPeriod(payment)}</p>
                <p className={`text-xs [overflow-wrap:anywhere] ${DARK_MUTED_TEXT_CLASS}`}>
                  {paymentDetails(payment, current.currency)}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Remove the payment for ${paymentPeriod(payment)}`}
                onClick={() => form.handleRemove(payment)}
                className={DANGER_BUTTON_CLASS}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
