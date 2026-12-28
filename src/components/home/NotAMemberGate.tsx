/**
 * What a signed-in user sees on an academy address where they are not a member: the academy's own
 * join-request form if its manager has configured one, otherwise the "contact the academy" card.
 * There is no card row here (see AppShell: no top bar either), only a quiet "Log out" link, and under it
 * the academy's public news.
 */

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent, ReactElement, ReactNode } from "react";

import type { JoinRequestField } from "../../api/joinRequestApi";
import { listJoinRequestFields, submitJoinRequest } from "../../api/joinRequestApi";
import { useLogout } from "../../hooks/useLogout";
import { AuthButton } from "../ui/AuthButton";
import { FadeInImage } from "../ui/FadeInImage";
import { FormField } from "../ui/FormField";
import { VisitorPosts } from "./VisitorPosts";

/** A quiet way to sign out from a card that has no top bar around it (see AppShell). */
function LogOutLink(): ReactElement {
  const logOut = useLogout();

  return (
    <button
      type="button"
      onClick={logOut}
      className="mt-6 text-xs font-bold uppercase tracking-wider text-white underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]"
    >
      Log out
    </button>
  );
}

interface AcademyHomeShellProps {
  /** The academy whose public news follows the card; null shows none. */
  subdomain: string | null;
  logo: string | null;
  academyName: string;
  maxWidthClassName: string;
  children: ReactNode;
}

/** Shared chrome for the academy-subdomain non-member screens: logo above the card,
 * same layout as the login/register page. The academy's own login video goes
 * behind this (rendered by AppShell, which already knows the route/academy). */
function AcademyHomeShell({
  subdomain,
  logo,
  academyName,
  maxWidthClassName,
  children,
}: AcademyHomeShellProps): ReactElement {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-5 py-10">
      <div className={`flex w-full flex-col items-center ${maxWidthClassName}`}>
        {logo && (
          <FadeInImage
            src={logo}
            alt={academyName}
            isEager
            frameClassName="mb-7 h-24 w-[280px] max-w-full rounded-xl"
            className="size-full object-contain"
          />
        )}
        {children}
      </div>
      <LogOutLink />
      {subdomain && (
        <div className={`w-full ${maxWidthClassName}`}>
          <VisitorPosts subdomain={subdomain} />
        </div>
      )}
    </div>
  );
}

interface NotAMemberCardProps {
  subdomain: string | null;
  academyName: string;
  academyLogo: string | null;
  contactPhone: string;
}

function NotAMemberCard({
  subdomain,
  academyName,
  academyLogo,
  contactPhone,
}: NotAMemberCardProps): ReactElement {
  return (
    <AcademyHomeShell
      subdomain={subdomain}
      logo={academyLogo}
      academyName={academyName}
      maxWidthClassName="max-w-[500px]"
    >
      <div className="w-full rounded-[22px] border border-mint bg-white/40 px-8 py-10 text-center shadow-[0_24px_50px_-22px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:px-10">
        <h2 className="text-xl font-extrabold leading-tight text-black">
          Welcome to{" "}
          <span className="bg-gradient-to-r from-sand to-coral bg-clip-text text-transparent">
            {academyName}
          </span>{" "}
          Academy
        </h2>
        <p className="mx-auto mt-3 max-w-[380px] text-[15px] leading-relaxed text-black/70">
          You&apos;re not a member yet.
        </p>
        <p className="mx-auto mt-1.5 max-w-[380px] text-[15px] leading-relaxed text-black/70">
          For more details, please contact us.
        </p>

        {contactPhone && (
          <a
            href={`tel:${contactPhone}`}
            className="mt-7 inline-flex items-center gap-2.5 rounded-xl bg-ink px-6 py-3.5 text-sm font-bold text-white shadow-[0_14px_26px_-10px_rgba(0,0,0,0.6)] transition-transform hover:-translate-y-0.5 hover:shadow-[0_18px_30px_-10px_rgba(0,0,0,0.7)]"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="size-4">
              <path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1.1-.2c1.1.5 2.4.7 3.7.7a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.7 21 3 13.3 3 4a1 1 0 0 1 1-1h3.3a1 1 0 0 1 1 1c0 1.3.2 2.6.7 3.7a1 1 0 0 1-.2 1.1L6.6 10.8Z" />
            </svg>
            {contactPhone}
          </a>
        )}
      </div>
    </AcademyHomeShell>
  );
}

interface JoinRequestFormCardProps {
  subdomain: string;
  academyName: string;
  academyLogo: string | null;
  fields: JoinRequestField[];
}

type JoinRequestSubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "error"; message: string }
  | { status: "submitted" };

/** The academy's own join-request form, shown instead of NotAMemberCard once a manager has configured it. */
function JoinRequestFormCard({
  subdomain,
  academyName,
  academyLogo,
  fields,
}: JoinRequestFormCardProps): ReactElement {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [state, setState] = useState<JoinRequestSubmitState>({ status: "idle" });

  function handleChange(fieldId: number, value: string): void {
    setAnswers((current) => ({ ...current, [String(fieldId)]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setState({ status: "submitting" });
    submitJoinRequest(subdomain, answers)
      .then(() => setState({ status: "submitted" }))
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : "Could not submit your request.";
        setState({ status: "error", message });
      });
  }

  if (state.status === "submitted") {
    return (
      <AcademyHomeShell
        subdomain={subdomain}
        logo={academyLogo}
        academyName={academyName}
        maxWidthClassName="max-w-[500px]"
      >
        <div className="w-full rounded-[22px] border border-mint bg-white/40 px-8 py-10 text-center shadow-[0_24px_50px_-22px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:px-10">
          <h2 className="text-xl font-extrabold text-black">Request sent!</h2>
          <p className="mx-auto mt-3 max-w-[380px] text-[15px] leading-relaxed text-black/70">
            We&apos;ve let {academyName} know you&apos;d like to join. They&apos;ll be in touch.
          </p>
        </div>
      </AcademyHomeShell>
    );
  }

  return (
    <AcademyHomeShell
      subdomain={subdomain}
      logo={academyLogo}
      academyName={academyName}
      maxWidthClassName="max-w-[500px]"
    >
      <div className="w-full rounded-[22px] border border-mint bg-white/40 px-8 py-9 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:px-10">
        <h2 className="text-center text-xl font-extrabold leading-tight text-black">
          Join{" "}
          <span className="bg-gradient-to-r from-sand to-coral bg-clip-text text-transparent">
            {academyName}
          </span>
        </h2>
        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          {fields.map((field) => (
            <FormField
              key={field.id}
              id={`jr-${field.id}`}
              label={field.label}
              optional={!field.required}
              required={field.required}
              value={answers[String(field.id)] ?? ""}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                handleChange(field.id, event.target.value)
              }
            />
          ))}

          {state.status === "error" && <p className="text-sm text-red-400">{state.message}</p>}

          <AuthButton type="submit" fullWidth={false} disabled={state.status === "submitting"}>
            {state.status === "submitting" ? "Sending…" : "Send request"}
          </AuthButton>
        </form>
      </div>
    </AcademyHomeShell>
  );
}

interface NotAMemberGateProps {
  subdomain: string | null;
  academyName: string;
  academyLogo: string | null;
  contactPhone: string;
}

type JoinFieldsState =
  { status: "loading" } | { status: "error" } | { status: "ready"; fields: JoinRequestField[] };

/** Shows the academy's join-request form if its manager configured one, otherwise the "contact us" fallback. */
export function NotAMemberGate({
  subdomain,
  academyName,
  academyLogo,
  contactPhone,
}: NotAMemberGateProps): ReactElement {
  const [state, setState] = useState<JoinFieldsState>(() =>
    subdomain ? { status: "loading" } : { status: "error" },
  );

  useEffect(() => {
    if (!subdomain) {
      return;
    }
    listJoinRequestFields(subdomain)
      .then((fields) => setState({ status: "ready", fields }))
      .catch(() => setState({ status: "error" }));
  }, [subdomain]);

  if (state.status === "loading") {
    return <div className="min-h-full" />;
  }

  if (subdomain && state.status === "ready" && state.fields.length > 0) {
    return (
      <JoinRequestFormCard
        subdomain={subdomain}
        academyName={academyName}
        academyLogo={academyLogo}
        fields={state.fields}
      />
    );
  }

  return (
    <NotAMemberCard
      subdomain={subdomain}
      academyName={academyName}
      academyLogo={academyLogo}
      contactPhone={contactPhone}
    />
  );
}
