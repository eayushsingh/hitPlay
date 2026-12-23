import crypto from "crypto";
import { updateDb } from "@/lib/db/local-store";
import type { AnalyticsEvent } from "@/types/domain";

export function trackEvent(
  eventType: AnalyticsEvent["eventType"],
  userId?: string,
  metadata: Record<string, string | number | boolean> = {}
): void {
  try {
    updateDb((db) => {
      db.analytics.unshift({
        id: crypto.randomUUID(),
        userId,
        eventType,
        metadata,
        createdAt: new Date().toISOString(),
      });
      if (db.analytics.length > 2000) {
        db.analytics = db.analytics.slice(0, 2000);
      }
    });
  } catch {
    // Non-blocking analytics
  }
}
