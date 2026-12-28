/** An academy manager/admin's "Newsletters" page: post news, photos, and video, and manage the posts. */

import { useRef, useState } from "react";
import type { ReactElement } from "react";

import { PAGE_POST_BOX_CLASS } from "../components/newsletter/postBox";
import { PostComposer } from "../components/newsletter/PostComposer";
import { PostFeed } from "../components/newsletter/PostFeed";
import { useAuth } from "../state/AuthContext";
import { getAcademySubdomain } from "../utils/subdomain";

interface NewslettersPageProps {
  isManager: boolean;
}

/**
 * The page. The route only lets a manager or admin in, so the composer and the audiences are always shown.
 *
 * @param props - Whether the viewer is the manager (may moderate anyone's post).
 * @returns The composer and the posts.
 */
export function NewslettersPage({ isManager }: NewslettersPageProps): ReactElement {
  const subdomain = getAcademySubdomain();
  const { user } = useAuth();
  const [newsVersion, setNewsVersion] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);

  if (!subdomain || !user) {
    return <div className="min-h-full" />;
  }

  return (
    <div ref={topRef} className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 pb-6 pt-2 sm:px-8">
      {/* Raised, so the emoji grid that hangs below the composer is not covered by the first post. */}
      <PostComposer
        subdomain={subdomain}
        onPosted={() => setNewsVersion((version) => version + 1)}
        className={`z-10 ${PAGE_POST_BOX_CLASS}`}
      />
      <PostFeed
        subdomain={subdomain}
        currentUserId={user.id}
        isManager={isManager}
        canSetAudience
        isOnBackdrop
        reloadToken={newsVersion}
        onPageChange={() => topRef.current?.scrollIntoView({ block: "start" })}
      />
    </div>
  );
}
