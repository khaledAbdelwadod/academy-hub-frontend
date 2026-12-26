/** A modal for an academy manager to search registered users and add one as a member. */

import { useEffect, useState } from "react";
import type { ChangeEvent, ReactElement } from "react";

import type { ManagerMemberRow, ManagerUserSearchResult, MemberRole } from "../../api/managerMembersApi";
import { addMember, searchUsersToAdd } from "../../api/managerMembersApi";
import { MEMBER_ROLE_OPTIONS } from "../../utils/memberLabels";
import { DARK_ERROR_TEXT_CLASS, DARK_FOCUS_RING_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { FormField } from "../ui/FormField";
import { ModalShell } from "../ui/ModalShell";

interface AddMemberModalProps {
  subdomain: string;
  onClose: () => void;
  onAdded: (row: ManagerMemberRow) => void;
}

type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; results: ManagerUserSearchResult[] };

export function AddMemberModal({ subdomain, onClose, onAdded }: AddMemberModalProps): ReactElement {
  const [term, setTerm] = useState("");
  const [role, setRole] = useState<MemberRole>("player");
  const [search, setSearch] = useState<SearchState>({ status: "idle" });
  const [addingUserId, setAddingUserId] = useState<number | null>(null);
  const [addError, setAddError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = term.trim();
    if (!trimmed) {
      return undefined;
    }
    const timeout = window.setTimeout(() => {
      setSearch({ status: "loading" });
      searchUsersToAdd(subdomain, trimmed)
        .then((results) => setSearch({ status: "ready", results }))
        .catch((error: unknown) => {
          const message = error instanceof Error ? error.message : "Search failed.";
          setSearch({ status: "error", message });
        });
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [term, subdomain]);

  function handlePick(user: ManagerUserSearchResult): void {
    setAddingUserId(user.id);
    setAddError(null);
    addMember(subdomain, user.id, role)
      .then((row) => onAdded(row))
      .catch((error: unknown) => {
        setAddError(error instanceof Error ? error.message : "Could not add that member.");
      })
      .finally(() => setAddingUserId(null));
  }

  return (
    <ModalShell title="Add member" onClose={onClose} maxWidthClassName="max-w-lg" theme="glass">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-white">Role</span>
          <div className="flex gap-2">
            {MEMBER_ROLE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={role === option.value}
                onClick={() => setRole(option.value)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-bold text-white transition-colors ${DARK_FOCUS_RING_CLASS} ${
                  role === option.value ? "border-mint bg-mint" : "border-white/20 bg-white/10 hover:bg-white/20"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <FormField
          id="am-search"
          theme="glass"
          label="Search by email or phone"
          value={term}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setTerm(event.target.value)}
          placeholder="amira@example.com"
          autoComplete="off"
        />

        {term.trim() !== "" && search.status === "loading" && (
          <p className={`text-sm ${DARK_MUTED_TEXT_CLASS}`}>Searching…</p>
        )}
        {term.trim() !== "" && search.status === "error" && (
          <p className={DARK_ERROR_TEXT_CLASS}>{search.message}</p>
        )}
        {term.trim() !== "" && search.status === "ready" && search.results.length === 0 && (
          <p className={`text-sm ${DARK_MUTED_TEXT_CLASS}`}>No users match.</p>
        )}
        {term.trim() !== "" && search.status === "ready" && search.results.length > 0 && (
          <ul className="flex max-h-64 flex-col gap-1.5 overflow-y-auto">
            {search.results.map((user) => (
              <li key={user.id}>
                <button
                  type="button"
                  onClick={() => handlePick(user)}
                  disabled={addingUserId !== null}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/7 px-3 py-2 text-start text-sm text-white transition-colors hover:bg-white/15 disabled:opacity-60 ${DARK_FOCUS_RING_CLASS}`}
                >
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    <span className="font-semibold">
                      {user.first_name} {user.last_name}
                    </span>{" "}
                    <span className={DARK_MUTED_TEXT_CLASS}>
                      {user.email} · {user.phone}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-mint">
                    {addingUserId === user.id ? "Adding…" : "Add"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {addError && <p className={DARK_ERROR_TEXT_CLASS}>{addError}</p>}
      </div>
    </ModalShell>
  );
}
