/** The "write a comment" box at the bottom of the viewer: fixed to the bottom of the sheet or of the panel. */

import { useId, useState } from "react";
import type { ChangeEvent, FormEvent, ReactElement, Ref } from "react";

import { SmallButton } from "../../ui/SmallButton";

interface PostViewerCommentBoxProps {
  /** Adds the comment; resolves to true when it was added (the box then empties itself). */
  onSubmit: (body: string) => Promise<boolean>;
  /** Why the last add or delete failed, or null. */
  error: string | null;
  /** Grid placement classes from the viewer (the panel's column on a wide screen). */
  className: string;
  /** The text field, so the viewer can give it focus. */
  inputRef: Ref<HTMLInputElement>;
}

/**
 * The comment box. It does not scroll with the post: on a phone it is the last row of the sheet, below the
 * scrolling part, and the sheet shrinks to the visible screen when the keyboard opens (see
 * `useVisualViewportFit`), so the box stays just above the keyboard. The field is 16 px high text on a
 * phone, because iOS zooms into a smaller one when it gets focus. Only the "Post" button is disabled while
 * sending, so the keyboard stays open.
 *
 * @param props - What to do on submit, the error to show, the placement and the field's ref.
 * @returns The form.
 */
export function PostViewerCommentBox({
  onSubmit,
  error,
  className,
  inputRef,
}: PostViewerCommentBoxProps): ReactElement {
  const inputId = useId();
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const body = draft.trim();
    if (!body || isSending) return;

    setIsSending(true);
    const isAdded = await onSubmit(body);
    setIsSending(false);
    if (isAdded) setDraft("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`shrink-0 border-t border-mint bg-white p-3 ${className}`}
    >
      {error && (
        <p role="alert" className="mb-2 text-sm text-red-500">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <label htmlFor={inputId} className="sr-only">
          Write a comment
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          dir="auto"
          value={draft}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value)}
          placeholder="Write a comment…"
          className="min-w-0 flex-1 rounded-lg border border-mint bg-white px-3 py-2 text-base text-black placeholder:text-gray-400 focus:border-pine focus:outline-none lg:py-1.5 lg:text-sm"
        />
        <SmallButton type="submit" variant="primary" disabled={isSending || !draft.trim()}>
          Post
        </SmallButton>
      </div>
    </form>
  );
}
