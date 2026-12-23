"use client";

import React, { useState } from "react";
import { Flag } from "lucide-react";
import { Button, Modal, Select, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/toast-provider";

export function ReportModal({
  open,
  onClose,
  targetType,
  targetId,
}: {
  open: boolean;
  onClose: () => void;
  targetType: "playlist" | "collection" | "profile";
  targetId: string;
}) {
  const { toast } = useToast();
  const [reason, setReason] = useState<"spam" | "inappropriate" | "copyright" | "impersonation">("spam");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, reason, details }),
      });
      if (res.ok) {
        toast("Report submitted for moderation review.", "success");
        setDetails("");
        onClose();
      } else {
        const data = await res.json();
        toast(data.error || "Could not submit report", "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Report Content">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium opacity-80">Reason</label>
          <Select
            value={reason}
            onChange={(e) =>
              setReason(e.target.value as "spam" | "inappropriate" | "copyright" | "impersonation")
            }
          >
            <option value="spam">Spam or misleading</option>
            <option value="inappropriate">Inappropriate content</option>
            <option value="copyright">Copyright complaint</option>
            <option value="impersonation">Impersonation</option>
          </Select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium opacity-80">Additional Details</label>
          <Textarea
            rows={3}
            placeholder="Describe the issue..."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" disabled={submitting}>
            <Flag className="h-4 w-4" />
            {submitting ? "Submitting..." : "Submit Report"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
