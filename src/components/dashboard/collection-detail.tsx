"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Plus, Trash2, UserPlus } from "lucide-react";
import { Button, Card, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/toast-provider";
import type { Collection, Playlist } from "@/types/domain";

export function CollectionDetailClient({
  initialCollection,
  initialPlaylists,
  availablePlaylists,
  isOwner,
}: {
  initialCollection: Collection;
  initialPlaylists: Playlist[];
  availablePlaylists: Playlist[];
  isOwner: boolean;
}) {
  const { toast } = useToast();
  const [collection, setCollection] = useState(initialCollection);
  const [playlists, setPlaylists] = useState(initialPlaylists);
  const [name, setName] = useState(initialCollection.name);
  const [inviteUsername, setInviteUsername] = useState("");

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/collections/${collection.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (res.ok) {
      const data = await res.json();
      setCollection(data.collection);
      toast("Collection renamed.", "success");
    }
  };

  const handleAddPlaylist = async (playlist: Playlist) => {
    const res = await fetch(`/api/collections/${collection.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ addPlaylistId: playlist.id }),
    });
    if (res.ok) {
      setPlaylists((prev) => [playlist, ...prev]);
      toast("Playlist added to collection.", "success");
    }
  };

  const handleRemovePlaylist = async (playlistId: string) => {
    const res = await fetch(`/api/collections/${collection.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ removePlaylistId: playlistId }),
    });
    if (res.ok) {
      setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
      toast("Removed from collection.", "info");
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/collections/${collection.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inviteUsername, isCollaborative: true }),
    });
    const data = await res.json();
    if (res.ok) {
      setInviteUsername("");
      toast("Collaborator invited!", "success");
    } else {
      toast(data.error || "Could not invite user", "error");
    }
  };

  const notInCollection = availablePlaylists.filter(
    (p) => !playlists.some((existing) => existing.id === p.id)
  );

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/collections"
        className="inline-flex items-center gap-1.5 text-xs opacity-75 hover:opacity-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Collections
      </Link>

      <Card className="space-y-4">
        <div
          className={`h-28 rounded-xl bg-gradient-to-br ${collection.coverGradient} p-5 flex items-end justify-between text-white`}
        >
          <div>
            <h1 className="text-2xl font-bold">{collection.name}</h1>
            <p className="text-xs opacity-85">{collection.description}</p>
          </div>
          <span className="text-xs bg-black/30 px-3 py-1 rounded-full">
            {playlists.length} playlists
          </span>
        </div>

        {isOwner && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <form onSubmit={handleRename} className="flex gap-2">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-label="Collection name"
              />
              <Button type="submit" variant="secondary">
                Rename
              </Button>
            </form>
            <form onSubmit={handleInvite} className="flex gap-2">
              <Input
                placeholder="Invite collaborator @username"
                value={inviteUsername}
                onChange={(e) => setInviteUsername(e.target.value)}
              />
              <Button type="submit" variant="outline">
                <UserPlus className="h-4 w-4" />
                Invite
              </Button>
            </form>
          </div>
        )}
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Playlists in this Collection</h2>
        {playlists.length === 0 ? (
          <Card className="text-sm opacity-70">
            No playlists in this collection yet. Add one below!
          </Card>
        ) : (
          <div className="space-y-2.5">
            {playlists.map((pl) => (
              <Card
                key={pl.id}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <Link href={`/p/${pl.slug}`} className="font-semibold text-sm hover:text-violet-400">
                    {pl.title}
                  </Link>
                  <div className="text-xs opacity-60">{pl.categorySlug}</div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={pl.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-violet-400"
                  >
                    Open <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleRemovePlaylist(pl.id)}
                    aria-label="Remove playlist from collection"
                    className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {notInCollection.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold">Add from Your Playlists</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {notInCollection.map((pl) => (
              <Card key={pl.id} className="p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{pl.title}</div>
                  <div className="text-xs opacity-60">{pl.categorySlug}</div>
                </div>
                <Button size="sm" variant="secondary" onClick={() => handleAddPlaylist(pl)}>
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
