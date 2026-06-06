import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth";
import { Card } from "@/components/ui";
import { isRoomVisible, formatDateTime } from "@/lib/pool-utils";
import type { Pool } from "@/types/database";

export default async function JoinRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;
  const supabase = await createClient();

  const { data: pool } = await supabase.from("pools").select("*").eq("id", id).single();
  if (!pool) notFound();

  const { data: reg } = await supabase
    .from("pool_registrations")
    .select("*")
    .eq("pool_id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!reg) redirect(`/pools/${id}`);

  const poolTyped = pool as Pool;
  const visible = isRoomVisible(poolTyped);

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <Link href={`/pools/${id}`} className="text-sm text-primary hover:underline">
        ← Back to pool
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Join room — {pool.title}</h1>
      <p className="text-sm text-muted">Match: {formatDateTime(pool.scheduled_at)}</p>

      <Card className="mt-8">
        {!visible ? (
          <div className="text-center py-6">
            <p className="text-lg font-medium">Room details not available yet</p>
            <p className="mt-2 text-sm text-muted">
              Room ID and password appear here 10 minutes before match start.
              {pool.room_visible_at && (
                <>
                  <br />
                  Available from: {formatDateTime(pool.room_visible_at)}
                </>
              )}
            </p>
          </div>
        ) : (
          <div className="space-y-6 text-center">
            <p className="text-sm text-accent font-medium">Room is open — join Free Fire custom room</p>
            <div>
              <p className="text-sm text-muted">Room ID</p>
              <p className="mt-1 text-3xl font-mono font-bold tracking-wider text-primary">
                {pool.room_id}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted">Password</p>
              <p className="mt-1 text-3xl font-mono font-bold">{pool.room_password}</p>
            </div>
            <p className="text-xs text-muted">
              Do not share publicly. Join before match lock-in.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
