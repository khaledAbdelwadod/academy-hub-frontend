/** A person's round picture, or their initials on the app's sand-to-coral gradient when they have none. */

import type { ReactElement } from "react";

import { FadeInImage } from "../ui/FadeInImage";

interface PersonAvatarProps {
  /** The picture's address, or null when the person has none. */
  avatarUrl: string | null;
  firstName: string;
  lastName: string;
  /** Tailwind size and text-size classes for the circle. Defaults to 36 px. */
  className?: string;
  /** True when the circle is on the first screen, so the picture loads at once. */
  isEager?: boolean;
}

/**
 * The avatar of a post's or a comment's author. The picture is decoration (the name is always written
 * next to it), so it has no text alternative.
 *
 * @param props - The picture, the name and the size.
 * @returns The circle.
 */
export function PersonAvatar({
  avatarUrl,
  firstName,
  lastName,
  className = "size-9 text-xs",
  isEager = false,
}: PersonAvatarProps): ReactElement {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-sand to-coral font-bold text-white ${className}`}
    >
      {avatarUrl ? (
        <FadeInImage
          src={avatarUrl}
          alt=""
          isEager={isEager}
          frameClassName="size-full"
          placeholderClassName="bg-neutral-800"
          className="size-full object-cover"
        />
      ) : (
        `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
      )}
    </span>
  );
}
