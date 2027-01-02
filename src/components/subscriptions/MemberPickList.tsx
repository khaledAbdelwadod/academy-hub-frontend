/** Searching the academy's active members and ticking several of them. */

import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import type { ManagerMemberList } from "../../api/managerMembersApi";
import { buildMembersUrl, listMembers } from "../../api/managerMembersApi";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { CheckRow } from "../ui/CheckRow";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { ErrorBox } from "../ui/DarkStatus";
import { OUTLINE_BUTTON_CLASS } from "../ui/darkStyles";
import { InFormSearch } from "../ui/InFormSearch";

const SEARCH_DEBOUNCE_MS = 300;
/** How many matching members the picker lists at once; more are reached by searching. */
const MEMBER_PICKER_LIMIT = "100";

interface MemberAnswer {
  /** The search and attempt the answer belongs to. */
  key: string;
  result: { page: ManagerMemberList } | { error: string };
}

interface MemberSearch {
  isLoading: boolean;
  /** The latest answer's members; kept while the next one loads. */
  page: ManagerMemberList | null;
  error: string | null;
  retry: () => void;
}

/** The active members matching a search, with loading, error and retry. */
function useMemberSearch(subdomain: string, search: string): MemberSearch {
  const [query, setQuery] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<MemberAnswer | null>(null);
  const key = `${attempt}:${query}`;

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    const url = buildMembersUrl(subdomain, { status: "active", name: query, limit: MEMBER_PICKER_LIMIT });
    listMembers(url)
      .then((page) => {
        if (!cancelled) setAnswer({ key, result: { page } });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message = toErrorMessage(error, "Could not load members.");
        logger.error("Failed to load members for assignment", { error: message });
        setAnswer({ key, result: { error: message } });
      });
    return () => {
      cancelled = true;
    };
  }, [subdomain, query, key]);

  const isLoading = answer?.key !== key;
  const result = answer?.result;
  return {
    isLoading,
    page: result && "page" in result ? result.page : null,
    error: !isLoading && result && "error" in result ? result.error : null,
    retry: () => setAttempt((value) => value + 1),
  };
}

interface MemberPickListProps {
  subdomain: string;
  selected: ReadonlySet<number>;
  onChange: (selected: Set<number>) => void;
}

export function MemberPickList({ subdomain, selected, onChange }: MemberPickListProps): ReactElement {
  const [search, setSearch] = useState("");
  const { isLoading, page, error, retry } = useMemberSearch(subdomain, search);

  function toggle(membershipId: number): void {
    const next = new Set(selected);
    if (!next.delete(membershipId)) next.add(membershipId);
    onChange(next);
  }

  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="sr-only">Members</legend>
      <div className="flex items-center justify-between gap-3">
        <span aria-hidden="true" className="text-xs font-bold uppercase tracking-wider">
          Members
        </span>
        <span aria-live="polite" className={`text-sm ${DARK_MUTED_TEXT_CLASS}`}>
          {selected.size} selected
        </span>
      </div>
      <InFormSearch id="assign-search" label="Search by name" term={search} onTermChange={setSearch} />
      {isLoading && (
        <p role="status" className={`py-2 text-sm ${DARK_MUTED_TEXT_CLASS}`}>
          Loading members…
        </p>
      )}
      {error && <ErrorBox message={error} onRetry={retry} />}
      {!isLoading && page?.results.length === 0 && (
        <p className={`py-2 text-sm ${DARK_MUTED_TEXT_CLASS}`}>No active members found.</p>
      )}
      {page && page.results.length > 0 && (
        <ul role="list" className="flex max-h-96 flex-col gap-2 overflow-y-auto p-1">
          {page.results.map((member) => (
            <CheckRow
              key={member.id}
              name={`${member.first_name} ${member.last_name}`}
              detail={member.role}
              isChecked={selected.has(member.id)}
              onToggle={() => toggle(member.id)}
            />
          ))}
        </ul>
      )}
      {page && page.count > page.results.length && (
        <p className={`text-xs ${DARK_MUTED_TEXT_CLASS}`}>
          Showing {page.results.length} of {page.count} - search to narrow it down.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onChange(new Set([...selected, ...(page?.results.map((member) => member.id) ?? [])]))}
          className={OUTLINE_BUTTON_CLASS}
        >
          Select all shown
        </button>
        <button type="button" onClick={() => onChange(new Set())} className={OUTLINE_BUTTON_CLASS}>
          Clear
        </button>
      </div>
    </fieldset>
  );
}
