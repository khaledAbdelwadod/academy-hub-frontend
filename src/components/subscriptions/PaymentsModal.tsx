/** The super admin's window (Fees) to record a payment against one subscription and review or remove past ones. */

import type { ChangeEvent, ReactElement } from "react";

import type { Payment } from "../../api/paymentApi";
import type { Subscription } from "../../api/subscriptionApi";
import { usePayments } from "../../hooks/usePayments";
import {
  describeBilling,
  describeStatus,
  formatMoney,
  paymentDetails,
  paymentPeriod,
  subscriptionTitle,
} from "../../utils/subscriptionFormat";
import { AuthButton } from "../ui/AuthButton";
import { FormField } from "../ui/FormField";
import { ModalShell } from "../ui/ModalShell";
import { SmallButton } from "../ui/SmallButton";
import { SubscriptionStatusBadge } from "./SubscriptionStatusBadge";

interface PaymentsModalProps {
  subscription: Subscription;
  /** The subscription's payments endpoint, e.g. "/api/admin/platform-subscriptions/12/payments/". */
  paymentsPath: string;
  onClose: () => void;
  /** Called after a payment is recorded or removed, so the table behind can refresh. */
  onChanged: () => void;
}

function PaymentRow({ payment, currency, onRemove }: { payment: Payment; currency: string; onRemove: () => void }): ReactElement {
  return (
    <li className="flex items-start justify-between gap-3 border-t border-mint/40 py-3 first:border-t-0">
      <div className="min-w-0">
        <p className="text-sm font-bold text-black">{paymentPeriod(payment)}</p>
        <p className="text-xs text-black/60 [overflow-wrap:anywhere]">{paymentDetails(payment, currency)}</p>
      </div>
      <SmallButton variant="danger" onClick={onRemove}>
        Remove
      </SmallButton>
    </li>
  );
}

export function PaymentsModal({ subscription, paymentsPath, onClose, onChanged }: PaymentsModalProps): ReactElement {
  const form = usePayments(subscription, paymentsPath, onChanged);
  const { current, payments, formState, isRecurring, reason, coverage, amount } = form;
  // A failed history load is shown until the next save or removal, and not once a payment has been recorded.
  const loadError = payments === null && formState.status === "idle" ? form.loadError : null;
  const errorMessage = formState.status === "error" ? formState.message : loadError;

  const memberName = `${current.member.first_name} ${current.member.last_name}`;
  const title =
    current.kind === "platform" ? `Platform fee · ${current.academy.name}` : subscriptionTitle(current);

  return (
    <ModalShell title="Payments" onClose={onClose} maxWidthClassName="max-w-xl">
      <div className="flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-base font-extrabold text-black">
              <bdi>{memberName}</bdi>
            </p>
            <p className="text-sm text-black/70">
              <bdi>{title}</bdi> · {describeBilling(current)}
              {current.price !== null && ` · ${formatMoney(current.price, current.currency)}`}
            </p>
            <p className="mt-0.5 text-sm text-black">{describeStatus(current)}</p>
          </div>
          <SubscriptionStatusBadge status={current.status} />
        </div>

        {reason ? (
          <p className="rounded-xl border border-mint bg-white px-4 py-3 text-sm text-black/70">{reason}</p>
        ) : (
          <form onSubmit={form.handleSubmit} className="flex flex-col gap-3 rounded-xl border border-mint p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-black/80">Record a payment</p>
            <div className={`grid grid-cols-1 gap-3 ${isRecurring ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
              <FormField
                id="pay-amount"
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
                label="Paid on"
                type="date"
                value={form.paidOn}
                onChange={(event: ChangeEvent<HTMLInputElement>) => form.setPaidOn(event.target.value)}
                required
              />
              {isRecurring && (
                <FormField
                  id="pay-period-start"
                  label="Covers from"
                  type="date"
                  value={form.periodStart}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => form.setPeriodStart(event.target.value)}
                  required
                />
              )}
            </div>
            <FormField
              id="pay-note"
              label="Note"
              optional
              placeholder="e.g. receipt number"
              value={form.note}
              onChange={(event: ChangeEvent<HTMLInputElement>) => form.setNote(event.target.value)}
            />
            {coverage && <p className="text-xs text-black/60">This payment covers {coverage}.</p>}
            <AuthButton type="submit" fullWidth={false} disabled={formState.status === "saving" || amount === ""}>
              {formState.status === "saving" ? "Saving…" : "Record payment"}
            </AuthButton>
          </form>
        )}

        {errorMessage && <p className="text-sm text-red-400">{errorMessage}</p>}

        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-black/80">History</p>
          {payments === null && <p className="text-sm text-black/50">Loading…</p>}
          {payments?.length === 0 && <p className="text-sm text-black/50">No payments recorded yet.</p>}
          {payments && payments.length > 0 && (
            <ul className="max-h-64 overflow-y-auto">
              {payments.map((payment) => (
                <PaymentRow
                  key={payment.id}
                  payment={payment}
                  currency={current.currency}
                  onRemove={() => form.handleRemove(payment)}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
