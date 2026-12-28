/** A post's edit mode: its text and, for a manager or admin, who can see it. */

import { useState } from "react";
import type { FormEvent, ReactElement } from "react";

import type { Post, PostDraft } from "../../api/newsletterApi";
import { DARK_INPUT_CLASS } from "../ui/darkGlass";
import { SmallButton } from "../ui/SmallButton";
import { AudiencePicker } from "./AudiencePicker";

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
  const [audience, setAudience] = useState(post.audience);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const text = body.trim();
    if (!text) return;
    onSave(canSetAudience ? { body: text, audience } : { body: text });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2">
      <textarea
        aria-label="Post text"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={3}
        className={`w-full rounded-lg border px-3 py-2 text-sm ${DARK_INPUT_CLASS}`}
      />
      {canSetAudience && <AudiencePicker value={audience} onChange={setAudience} disabled={isBusy} />}
      <div className="flex gap-2">
        <SmallButton type="submit" variant="primary" disabled={isBusy || !body.trim()}>
          Save
        </SmallButton>
        <SmallButton type="button" variant="dark" disabled={isBusy} onClick={onCancel}>
          Cancel
        </SmallButton>
      </div>
    </form>
  );
}
