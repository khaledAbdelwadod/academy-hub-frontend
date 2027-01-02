/** The text of a post, with its **bold** and *italic* markers shown as formatting. */

import type { ReactElement } from "react";

import { formatPostBody } from "../../utils/postFormatting";

interface PostBodyTextProps {
  /** The post's text exactly as it was typed. */
  body: string;
  /** Tailwind classes for spacing, size and colour. */
  className?: string;
}

/**
 * The post's text. This is the one place a post's text becomes markup: `formatPostBody` escapes it first
 * and only then adds `<strong>` and `<em>`, so nothing a member typed can run as HTML.
 *
 * @param props - The text and its classes.
 * @returns The paragraph.
 */
export function PostBodyText({ body, className = "" }: PostBodyTextProps): ReactElement {
  return (
    <p
      className={`user-text whitespace-pre-wrap ${className}`}
      dangerouslySetInnerHTML={{ __html: formatPostBody(body) }}
    />
  );
}
