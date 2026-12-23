"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Car, FolderHeart, Plus, Trash2, Users } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Textarea,
} from "@/components/ui/primitives";
import { useToast } from "@/components/providers/toast-provider";
import type { Collection } from "@/types/domain";

const PRESET_COLLECTIONS = [
  "Morning Drive",
  "Night Drive",
  "Highway Vibes",
  "Romantic",
  "Workout",
  "Party",
  "Chill",
  "Travel",
  "Devotional",
  "Bollywood",
  "Punjabi Hits",
];

export function CollectionsManager({
  initialCollections,
}: {
  initialCollections: Collection[];
}) {
  const { toast } = useToast();
  const [collections, setCollections] = useState<Collection[]>(initialCollections);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [isCarMode, setIsCarMode] = useState(true);
  const [isCollaborative, setIsCollaborative] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          isPublic,
          isCarMode,
          isCollaborative,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCollections((prev) => [data.collection, ...prev]);
        toast("Collection created!", "success");
        setOpen(false);
        setName("");
        setDescription("");
      } else {
        toast(data.error || "Failed to create collection", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/collections/${id}`, { method: "DELETE" });
    if (res.ok) {
      setCollections((prev) => prev.filter((c) => c.id !== id));
      toast("Collection deleted.", "info");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Smart Collections</h1>
          <p className="text-sm opacity-70">
            Group playlists by mood, drive time, or trip. A playlist can belong to multiple collections.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          New Collection
        </Button>
      </div>

      {collections.length === 0 ? (
        <EmptyState
          icon={<FolderHeart className="h-6 w-6" />}
          title="No collections yet"
          description="Create collections like Morning Drive, Night Drive, or Highway Vibes."
          action={<Button onClick={() => setOpen(true)}>Create Collection</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {collections.map((col) => (
            <Card key={col.id} className="flex flex-col justify-between gap-4">
              <div>
                <Link
                  href={`/dashboard/collections/${col.id}`}
                  className={`h-24 rounded-xl bg-gradient-to-br ${col.coverGradient} p-4 flex flex-col justify-between text-white mb-3`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs bg-black/30 px-2.5 py-0.5 rounded-full">
                      {col.playlistIds.length} playlists
                    </span>
                    <div className="flex gap-1">
                      {col.isCarMode && <Car className="h-4 w-4" />}
                      {col.isCollaborative && <Users className="h-4 w-4" />}
                    </div>
                  </div>
                  <div className="font-bold text-lg truncate">{col.name}</div>
                </Link>
                <p className="text-xs opacity-75 line-clamp-2">
                  {col.description || "Curated HITRIDE collection"}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <div className="flex gap-1.5">
                  <Badge>{col.isPublic ? "Public" : "Private"}</Badge>
                  {col.isCarMode && <Badge>Car Mode</Badge>}
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/dashboard/collections/${col.id}`}
                    className="text-xs text-violet-400 hover:underline font-medium"
                  >
                    Manage
                  </Link>
                  <button
                    type="button"
                    aria-label="Delete collection"
                    onClick={() => handleDelete(col.id)}
                    className="p-1 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Create Smart Collection">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium opacity-75 block">Quick Presets</span>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_COLLECTIONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setName(preset)}
                  className="px-2.5 py-1 rounded-full text-xs elevated-surface hover:border-violet-500/40 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="col-name" className="text-xs font-medium opacity-80">
              Collection Name
            </label>
            <Input
              id="col-name"
              required
              placeholder="Highway Vibes"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="col-desc" className="text-xs font-medium opacity-80">
              Description
            </label>
            <Textarea
              id="col-desc"
              rows={2}
              placeholder="Long road trip favorites..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isCarMode}
                onChange={(e) => setIsCarMode(e.target.checked)}
              />
              Show in Car Mode
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />
              Public collection (shareable)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isCollaborative}
                onChange={(e) => setIsCollaborative(e.target.checked)}
              />
              Allow invited collaborators to add playlists
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Creating..." : "Create Collection"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
