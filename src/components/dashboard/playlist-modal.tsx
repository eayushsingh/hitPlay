"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { COVER_GRADIENTS } from "@/lib/utils";
import { Button, Input, Modal, Select, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/toast-provider";
import type { Category, Collection, Playlist } from "@/types/domain";

export function PlaylistModal({
  open,
  onClose,
  categories,
  collections,
  editingPlaylist,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  collections: Collection[];
  editingPlaylist?: Playlist | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [externalUrl, setExternalUrl] = useState(editingPlaylist?.externalUrl || "");
  const [title, setTitle] = useState(editingPlaylist?.title || "");
  const [description, setDescription] = useState(editingPlaylist?.description || "");
  const [categorySlug, setCategorySlug] = useState(
    editingPlaylist?.categorySlug || categories[0]?.slug || "road-trip"
  );
  const [coverGradient, setCoverGradient] = useState<string>(
    editingPlaylist?.coverGradient || COVER_GRADIENTS[0]
  );
  const [tagsInput, setTagsInput] = useState(
    editingPlaylist ? editingPlaylist.tags.join(", ") : ""
  );
  const [isPublic, setIsPublic] = useState(editingPlaylist?.isPublic ?? true);
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const urlLooksValid =
    externalUrl.includes("youtube.com") || externalUrl.includes("youtu.be")
      ? externalUrl.includes("list=")
      : false;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const endpoint = editingPlaylist
        ? `/api/playlists/${editingPlaylist.id}`
        : "/api/playlists";
      const method = editingPlaylist ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          externalUrl,
          title,
          description,
          categorySlug,
          coverGradient,
          tags,
          isPublic,
          collectionIds: editingPlaylist ? undefined : selectedCollections,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save playlist");
        return;
      }

      toast(
        editingPlaylist ? "Playlist updated!" : "Playlist added to your library!",
        "success"
      );
      onSaved();
      onClose();
    } catch {
      setError("Network error while saving playlist.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingPlaylist ? "Edit Playlist" : "Add YouTube Playlist"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 p-3 text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="pl-url" className="text-xs font-medium opacity-80">
            YouTube / YouTube Music Playlist URL
          </label>
          <Input
            id="pl-url"
            required
            placeholder="https://www.youtube.com/playlist?list=PL..."
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
          />
          {externalUrl && (
            <div className="text-[11px] flex items-center gap-1.5">
              {urlLooksValid ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Valid YouTube playlist link detected
                </span>
              ) : (
                <span className="text-amber-400">
                  Make sure the URL includes a valid <code>?list=</code> playlist ID
                </span>
              )}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pl-title" className="text-xs font-medium opacity-80">
            Custom Playlist Title
          </label>
          <Input
            id="pl-title"
            required
            placeholder="Morning Highway Bollywood Vibes"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pl-desc" className="text-xs font-medium opacity-80">
            Description
          </label>
          <Textarea
            id="pl-desc"
            rows={2}
            placeholder="Best tracks for early morning drives..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="pl-cat" className="text-xs font-medium opacity-80">
              Category
            </label>
            <Select
              id="pl-cat"
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pl-tags" className="text-xs font-medium opacity-80">
              Tags (comma separated)
            </label>
            <Input
              id="pl-tags"
              placeholder="highway, sunset, bollywood"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium opacity-80 block">Cover Theme</span>
          <div className="flex flex-wrap gap-2">
            {COVER_GRADIENTS.map((grad) => (
              <button
                key={grad}
                type="button"
                onClick={() => setCoverGradient(grad)}
                aria-label={`Select cover gradient ${grad}`}
                className={`h-8 w-12 rounded-lg bg-gradient-to-br ${grad} cursor-pointer ${
                  coverGradient === grad ? "ring-2 ring-white scale-105" : "opacity-75"
                }`}
              />
            ))}
          </div>
        </div>

        {!editingPlaylist && collections.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-xs font-medium opacity-80 block">
              Add to Collections (optional)
            </span>
            <div className="flex flex-wrap gap-2">
              {collections.map((col) => {
                const active = selectedCollections.includes(col.id);
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() =>
                      setSelectedCollections((prev) =>
                        active ? prev.filter((id) => id !== col.id) : [...prev, col.id]
                      )
                    }
                    className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                      active
                        ? "bg-violet-600 text-white border-violet-500"
                        : "elevated-surface opacity-80"
                    }`}
                  >
                    {col.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <label className="flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="rounded"
          />
          Make playlist public (discoverable & shareable)
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : editingPlaylist
                ? "Save Changes"
                : "Save Playlist"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
