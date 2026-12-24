"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Heart,
  Pencil,
  Share2,
  Trash2,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { ShareModal } from "@/components/shared/share-modal";
import type { Playlist } from "@/types/domain";

export function PlaylistCard({
  playlist,
  isFavorite,
  onToggleFavorite,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  canEdit = true,
}: {
  playlist: Playlist;
  isFavorite: boolean;
  onToggleFavorite?: (id: string) => void;
  onEdit?: (playlist: Playlist) => void;
  onDelete?: (id: string) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canEdit?: boolean;
}) {
  const [shareOpen, setShareOpen] = useState(false);

  const handleOpenExternal = () => {
    fetch(`/api/playlists/${playlist.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "open" }),
    }).catch(() => {});
  };

  const tracks = playlist.tracks || [];
  const newestTrack =
    tracks.length > 0 && (playlist.trackOrder || "bottom_to_top") === "bottom_to_top"
      ? tracks[tracks.length - 1]
      : null;
  const launchUrl = newestTrack ? newestTrack.url : playlist.externalUrl;

  return (
    <>
      <Card className="flex flex-col justify-between gap-4 hover:border-violet-500/30 transition-all">
        <div>
          <div
            className={`h-28 rounded-xl bg-gradient-to-br ${playlist.coverGradient} p-3.5 flex flex-col justify-between mb-3`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider bg-black/30 text-white px-2.5 py-0.5 rounded-full">
                {playlist.categorySlug}
              </span>
              {!playlist.isPublic && (
                <span className="text-[10px] bg-black/50 text-white px-2 py-0.5 rounded-full">
                  Private
                </span>
              )}
            </div>
            <div className="flex items-center justify-between text-white">
              <span className="text-xs opacity-90">
                {tracks.length > 0 ? `${tracks.length} tracks · Newest 1st` : "YouTube Playlist"}
              </span>
              <a
                href={launchUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOpenExternal}
                className="inline-flex items-center gap-1 rounded-full bg-white text-slate-950 px-3 py-1 text-xs font-bold hover:bg-violet-100"
              >
                Open
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <Link
            href={`/p/${playlist.slug}`}
            className="font-semibold text-base hover:text-violet-400 transition-colors line-clamp-1"
          >
            {playlist.title}
          </Link>
          <p className="text-xs opacity-70 line-clamp-2 mt-1">
            {playlist.description || "Saved YouTube playlist"}
          </p>

          {playlist.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {playlist.tags.slice(0, 4).map((tag) => (
                <Badge key={tag} className="text-[10px]">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          <div className="flex items-center gap-1">
            {onToggleFavorite && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                onClick={() => onToggleFavorite(playlist.id)}
              >
                <Heart
                  className={`h-4 w-4 ${
                    isFavorite ? "fill-rose-500 text-rose-500" : ""
                  }`}
                />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="Share playlist"
              onClick={() => setShareOpen(true)}
            >
              <Share2 className="h-4 w-4" />
            </Button>
          </div>

          {canEdit && (
            <div className="flex items-center gap-1">
              {onMoveUp && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Move playlist up"
                  onClick={onMoveUp}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </Button>
              )}
              {onMoveDown && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Move playlist down"
                  onClick={onMoveDown}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </Button>
              )}
              {onEdit && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Edit playlist"
                  onClick={() => onEdit(playlist)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              )}
              {onDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Delete playlist"
                  onClick={() => onDelete(playlist.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={playlist.title}
        shareUrl={`/p/${playlist.slug}`}
        playlistId={playlist.id}
      />
    </>
  );
}
