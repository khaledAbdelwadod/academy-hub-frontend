/** "Write a post": the manager's or admin's composer, in the Newsletters window and on the Newsletters page. */

import { useId, useRef } from "react";
import type { FormEvent, ReactElement } from "react";

import { DARK_ERROR_TEXT_CLASS } from "../ui/darkGlass";
import { SmallButton } from "../ui/SmallButton";
import { AddMediaButton } from "./AddMediaButton";
import { AudiencePicker } from "./AudiencePicker";
import { ComposerFiles } from "./ComposerFiles";
import { POST_TEXTAREA_CLASS } from "./composerStyles";
import { ComposerToolbar } from "./ComposerToolbar";
import { usePostComposer } from "./usePostComposer";

interface PostComposerProps {
  subdomain: string;
  /** Called once a new post exists, to reload the news. */
  onPosted: () => void;
  /** The box around the composer, which depends on what it sits on. */
  className: string;
}

/**
 * The composer: the text with its tools, photos and video, who can see the post, and Post.
 *
 * @param props - The academy, what to call after posting, and the box's classes.
 * @returns The form.
 */
export function PostComposer({ subdomain, onPosted, className }: PostComposerProps): ReactElement {
  const composer = usePostComposer(subdomain, onPosted);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const textId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    composer.submit();
  }

  return (
    <form onSubmit={handleSubmit} className={`flex shrink-0 flex-col gap-3 ${className}`}>
      <label htmlFor={textId} className="text-base font-semibold text-white">
        Write a post
      </label>
      <textarea
        ref={textareaRef}
        id={textId}
        dir="auto"
        value={composer.body}
        onChange={(event) => composer.setBody(event.target.value)}
        placeholder="Share news with your academy…"
        className={POST_TEXTAREA_CLASS}
      />
      <ComposerToolbar textareaRef={textareaRef} value={composer.body} onChange={composer.setBody}>
        <AddMediaButton onChoose={composer.setFiles} />
      </ComposerToolbar>
      <ComposerFiles files={composer.files} onChange={composer.setFiles} />
      <AudiencePicker value={composer.audience} onChange={composer.setAudience} disabled={composer.isPosting} />

      {composer.error && (
        <p role="alert" className={`whitespace-pre-line [overflow-wrap:anywhere] ${DARK_ERROR_TEXT_CLASS}`}>
          {composer.error}
        </p>
      )}
      <SmallButton
        type="submit"
        variant="primary"
        disabled={composer.isPosting || !composer.body.trim() || composer.audience === null}
        className="py-2.5"
      >
        {composer.isPosting ? "Posting…" : "Post"}
      </SmallButton>
      {/* Always in the page, so screen readers hear the confirmation when it appears. */}
      <p role="status" className="text-center text-sm font-semibold text-white empty:-mt-3">
        {composer.isPosted ? "Posted" : ""}
      </p>
    </form>
  );
}
