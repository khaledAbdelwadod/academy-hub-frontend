/** One academy in the www Home card: its video, logo and name. Tapping it goes to that academy's address. */

import type { ReactElement } from "react";

import type { MyAcademy } from "../../api/membershipApi";
import { academyHomeUrl } from "../../utils/subdomain";
import { FadeInImage } from "../ui/FadeInImage";

interface AcademyTileProps {
  academy: MyAcademy;
  /** True for a tile on the first screen, whose logo loads at once. */
  isEager: boolean;
}

/**
 * One academy as a tile; tapping it leaves www for that academy's own address.
 *
 * @param props - The academy to show, and whether to load its logo at once.
 * @returns The tile button.
 */
export function AcademyTile({ academy, isEager }: AcademyTileProps): ReactElement {
  function handlePick(): void {
    window.location.href = academyHomeUrl(academy.subdomain);
  }

  return (
    <button
      type="button"
      onClick={handlePick}
      className="group relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl border border-white/15 focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white"
    >
      {academy.login_background_video ? (
        <video
          src={academy.login_background_video}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-ink to-teal" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />

      <div className="relative flex h-full flex-col items-center justify-center gap-2 p-4 text-center">
        {academy.logo && (
          <FadeInImage
            src={academy.logo}
            alt=""
            isEager={isEager}
            frameClassName="h-12 w-[65%] rounded-lg"
            className="size-full object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]"
          />
        )}
        <p className="text-lg font-semibold text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
          <bdi>{academy.name}</bdi>
        </p>
      </div>
    </button>
  );
}
