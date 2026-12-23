"use client";

import React, { useState } from "react";
import { ExternalLink, Flag, Share2 } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { ShareModal } from "@/components/shared/share-modal";
import { ReportModal } from "@/components/shared/report-modal";

export function PublicPlaylistActions({
  playlistId,
  title,
  slug,
  externalUrl,
}: {
  playlistId: string;
  title: string;
  slug: string;
  externalUrl: string;
}) {
  const [shareOpen, setShareOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const handleOpen = () => {
    fetch(`/api/playlists/${playlistId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "open" }),
    }).catch(() => {});
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleOpen}
        >
          <Button size="lg">
            Open on YouTube
            <ExternalLink className="h-4 w-4" />
          </Button>
        </a>
        <Button variant="secondary" size="lg" onClick={() => setShareOpen(true)}>
          <Share2 className="h-4 w-4" />
          Share & QR Code
        </Button>
        <Button variant="ghost" size="md" onClick={() => setReportOpen(true)}>
          <Flag className="h-4 w-4" />
          Report
        </Button>
      </div>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={title}
        shareUrl={`/p/${slug}`}
        playlistId={playlistId}
      />

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="playlist"
        targetId={playlistId}
      />
    </>
  );
}
