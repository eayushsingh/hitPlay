"use client";

import React, { useState } from "react";
import { Share2, UserCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { ShareModal } from "@/components/shared/share-modal";
import { useToast } from "@/components/providers/toast-provider";

export function PublicProfileActions({
  targetUserId,
  username,
  displayName,
  initialFollowing,
  initialFollowerCount,
  isSelf,
}: {
  targetUserId: string;
  username: string;
  displayName: string;
  initialFollowing: boolean;
  initialFollowerCount: number;
  isSelf: boolean;
}) {
  const { toast } = useToast();
  const [following, setFollowing] = useState(initialFollowing);
  const [followerCount, setFollowerCount] = useState(initialFollowerCount);
  const [shareOpen, setShareOpen] = useState(false);

  const toggleFollow = async () => {
    const res = await fetch("/api/follows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId }),
    });
    if (res.status === 401) {
      toast("Please sign in to follow creators.", "info");
      return;
    }
    if (res.ok) {
      const data = await res.json();
      setFollowing(data.following);
      setFollowerCount((c) => (data.following ? c + 1 : Math.max(0, c - 1)));
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        {!isSelf && (
          <Button onClick={toggleFollow} variant={following ? "secondary" : "primary"}>
            {following ? (
              <>
                <UserCheck className="h-4 w-4" /> Following ({followerCount})
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" /> Follow ({followerCount})
              </>
            )}
          </Button>
        )}
        <Button variant="secondary" onClick={() => setShareOpen(true)}>
          <Share2 className="h-4 w-4" />
          Share Profile
        </Button>
      </div>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={`${displayName} (@${username})`}
        shareUrl={`/@${username}`}
      />
    </>
  );
}
