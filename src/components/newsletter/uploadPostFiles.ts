/** Uploading the composer's files to a post that already exists. */

import { uploadPostMedia } from "../../api/newsletterApi";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";

/**
 * Upload the files to the post one at a time, carrying on past a refused one. The post is already saved,
 * so one bad file must not stop the others or look as if the whole post failed (pressing Post again would
 * create it twice).
 *
 * @param subdomain - The academy's subdomain.
 * @param postId - The post the files belong to.
 * @param files - The files, in the order chosen.
 * @returns One line per file that failed, "name: why"; empty when all were uploaded.
 */
export async function uploadPostFiles(
  subdomain: string,
  postId: number,
  files: File[],
): Promise<string[]> {
  const failures: string[] = [];
  for (const file of files) {
    try {
      await uploadPostMedia(subdomain, postId, file);
    } catch (error: unknown) {
      const message = toErrorMessage(error, "Could not upload that file.");
      logger.error("Failed to upload a post file", { postId, error: message });
      failures.push(`${file.name}: ${message}`);
    }
  }
  return failures;
}
