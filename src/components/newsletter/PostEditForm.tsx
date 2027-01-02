/** A post's edit mode: its text and, for a manager or admin, who can see it. */

import { useState } from "react";
import type { FormEvent, ReactElement } from "react";

import type { Post, PostAudience, PostDraft } from "../../api/newsletterApi";
import { SmallButton } from "../ui/SmallButton";
import { AudiencePicker } from "./AudiencePicker";
import { POST_TEXTAREA_CLASS } from "./composerStyles";

interface PostEditFormProps {
  post: Post;
  /** Whether the viewer may choose who sees the post (manager or admin). */
  canSetAudience: boolean;
  isBusy: boolean;
  onSave: (draft: PostDraft) => void;
  onCancel: () => void;
}

/**
 * The form. It starts from the post as it is when edit mode opens.
 *
 * @param props - The post, whether the audience can be chosen, the busy state and the two actions.
 * @returns The form.
 */
export function PostEditForm({ post, canSetAudience, isBusy, onSave, onCancel }: PostEditFormProps): ReactElement {
  const [body, setBody] = useState(post.body);
  const [audience, setAudience] = useState<PostAudience | null>(post.audience);
  const canSave = !isBusy && body.trim() !== "" && (!canSetAudience || audience !== null);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!canSave) return;
    const text = body.trim();
    onSave(canSetAudience && audience ? { body: text, audience } : { body: text });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2">
      <textarea
        aria-label="Post text"
        dir="auto"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        className={POST_TEXTAREA_CLASS}
      />
      {canSetAudience && <AudiencePicker value={audience} onChange={setAudience} disabled={isBusy} />}
      <div className="flex gap-2">
        <SmallButton type="submit" variant="primary" disabled={!canSave}>
          Save
        </SmallButton>
        <SmallButton type="button" variant="dark" disabled={isBusy} onClick={onCancel}>
          Cancel
        </SmallButton>
      </div>
    </form>
  );
}
