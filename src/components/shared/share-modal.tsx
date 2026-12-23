"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import { Copy, Check, Share2, QrCode } from "lucide-react";
import { Button, Modal } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/toast-provider";

export function ShareModal({
  open,
  onClose,
  title,
  shareUrl,
  playlistId,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  shareUrl: string;
  playlistId?: string;
}) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const fullUrl =
    typeof window !== "undefined" && shareUrl.startsWith("/")
      ? `${window.location.origin}${shareUrl}`
      : shareUrl;

  useEffect(() => {
    if (!open || !fullUrl) return;
    QRCode.toDataURL(fullUrl, {
      width: 220,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [open, fullUrl]);

  const recordShare = () => {
    if (playlistId) {
      fetch(`/api/playlists/${playlistId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "share" }),
      }).catch(() => {});
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    recordShare();
    toast("Share link copied!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const encodedUrl = encodeURIComponent(fullUrl);
  const encodedText = encodeURIComponent(`Check out "${title}" on HITRIDE:`);

  return (
    <Modal open={open} onClose={onClose} title={`Share: ${title}`}>
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <input
            readOnly
            value={fullUrl}
            aria-label="Share URL"
            className="flex-1 h-10 rounded-xl px-3 text-xs elevated-surface"
          />
          <Button onClick={copyLink} size="md">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <a
            href={`https://wa.me/?text=${encodedText}%20${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={recordShare}
            className="elevated-surface rounded-xl py-2.5 text-center text-xs font-medium hover:border-emerald-500/40"
          >
            WhatsApp
          </a>
          <a
            href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={recordShare}
            className="elevated-surface rounded-xl py-2.5 text-center text-xs font-medium hover:border-sky-500/40"
          >
            Telegram
          </a>
          <a
            href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={recordShare}
            className="elevated-surface rounded-xl py-2.5 text-center text-xs font-medium hover:border-blue-500/40"
          >
            X / Twitter
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={recordShare}
            className="elevated-surface rounded-xl py-2.5 text-center text-xs font-medium hover:border-indigo-500/40"
          >
            Facebook
          </a>
        </div>

        <button
          type="button"
          onClick={copyLink}
          className="w-full elevated-surface rounded-xl py-2.5 text-xs font-medium flex items-center justify-center gap-2 hover:border-pink-500/40 cursor-pointer"
        >
          <Share2 className="h-3.5 w-3.5 text-pink-400" />
          Copy Link for Instagram Story / Bio
        </button>

        {qrDataUrl && (
          <div className="flex flex-col items-center gap-2 pt-2 border-t border-white/10">
            <div className="flex items-center gap-1.5 text-xs opacity-70">
              <QrCode className="h-3.5 w-3.5" />
              Scan QR Code to open on any phone
            </div>
            <Image
              src={qrDataUrl}
              alt={`QR code for ${title}`}
              width={176}
              height={176}
              unoptimized
              className="rounded-xl bg-white p-2 w-44 h-44"
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
