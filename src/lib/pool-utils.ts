import { ROOM_VISIBLE_MINUTES_BEFORE } from "@/lib/constants";
import type { Pool } from "@/types/database";

export function getRegistrationCount(
  registrations: { pool_id: string }[] | undefined,
  poolId: string
): number {
  return registrations?.filter((r) => r.pool_id === poolId).length ?? 0;
}

export function isRoomVisible(pool: Pool): boolean {
  if (!pool.room_id || !pool.room_visible_at) return false;
  return new Date() >= new Date(pool.room_visible_at);
}

export function defaultRoomVisibleAt(scheduledAt: string): string {
  const d = new Date(scheduledAt);
  d.setMinutes(d.getMinutes() - ROOM_VISIBLE_MINUTES_BEFORE);
  return d.toISOString();
}

export function formatINR(amount: number): string {
  return `₹${amount.toFixed(0)}`;
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}
