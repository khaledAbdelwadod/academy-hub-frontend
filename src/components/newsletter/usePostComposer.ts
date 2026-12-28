/** The state of a new post being written, and sending it. */

import { useEffect, useState } from "react";

import { createPost } from "../../api/newsletterApi";
import type { PostAudience } from "../../api/newsletterApi";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { uploadPostFiles } from "./uploadPostFiles";

const DEFAULT_AUDIENCE: PostAudience = "members";
/** How long the "Posted" confirmation stays. */
const POSTED_MESSAGE_MS = 4000;

export interface PostComposerState {
  body: string;
  setBody: (body: string) => void;
  files: File[];
  setFiles: (files: File[]) => void;
  /** Null while the user has chosen nobody; the post cannot be sent then. */
  audience: PostAudience | null;
  setAudience: (audience: PostAudience | null) => void;
  isPosting: boolean;
  /** True for a moment after a post was published with all its files. */
  isPosted: boolean;
  /** Why the post, or some of its files, did not go through. */
  error: string | null;
  submit: () => void;
}

/**
 * Keep the composer's fields and publish them.
 *
 * @param subdomain - The academy's subdomain.
 * @param onPosted - Called once a new post exists (even if some files were refused), to reload the news.
 * @returns The fields, their setters, the sending state and the send action.
 */
export function usePostComposer(subdomain: string, onPosted: () => void): PostComposerState {
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [audience, setAudience] = useState<PostAudience | null>(DEFAULT_AUDIENCE);
  const [isPosting, setIsPosting] = useState(false);
  const [isPosted, setIsPosted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isPosted) return undefined;
    const timeout = window.setTimeout(() => setIsPosted(false), POSTED_MESSAGE_MS);
    return () => window.clearTimeout(timeout);
  }, [isPosted]);

  async function send(text: string, chosenAudience: PostAudience): Promise<void> {
    try {
      const post = await createPost(subdomain, { body: text, audience: chosenAudience });
      // The post now exists: clear the composer even if some files were refused (so pressing Post again
      // cannot publish it twice), and say which.
      const failures = await uploadPostFiles(subdomain, post.id, files);
      if (failures.length > 0) {
        setError(["Your post was published without these files:", ...failures].join("\n"));
      } else {
        setIsPosted(true);
      }
      setBody("");
      setFiles([]);
      setAudience(DEFAULT_AUDIENCE);
      logger.info("Post published", { postId: post.id, audience: chosenAudience, refusedFiles: failures.length });
      onPosted();
    } catch (failure: unknown) {
      logger.error("Failed to create post", { error: toErrorMessage(failure, "unknown") });
      setError(toErrorMessage(failure, "Could not create that post."));
    } finally {
      setIsPosting(false);
    }
  }

  function submit(): void {
    const text = body.trim();
    if (!text || !audience || isPosting) return;
    setIsPosting(true);
    setIsPosted(false);
    setError(null);
    void send(text, audience);
  }

  return { body, setBody, files, setFiles, audience, setAudience, isPosting, isPosted, error, submit };
}
