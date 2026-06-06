import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAuth, getProfile } from "@/lib/auth";
import { Card, Badge } from "@/components/ui";
import { JoinPoolForm } from "@/components/JoinPoolForm";
import { formatINR, formatDateTime } from "@/lib/pool-utils";
import { MAX_PLAYERS } from "@/lib/constants";

export default async function PoolDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const profile = await getProfile();

  const { data: pool } = await supabase.from("pools").select("*").eq("id", id).single();
  if (!pool) notFound();

  const { count } = await supabase
    .from("pool_registrations")
    .select("*", { count: "exact", head: true })
    .eq("pool_id", id);

  let myReg = null;
  if (profile) {
    const { data } = await supabase
      .from("pool_registrations")
      .select("*")
      .eq("pool_id", id)
      .eq("user_id", profile.id)
      .maybeSingle();
    myReg = data;
  }

  const filled = count ?? 0;
  const canJoin =
    profile &&
    pool.status === "open" &&
    filled < MAX_PLAYERS &&
    !myReg;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/pools" className="text-sm text-primary hover:underline">
        ← All pools
      </Link>
      <h1 className="mt-4 text-3xl font-bold">{pool.title}</h1>
      <div className="mt-2">
        <Badge>{pool.status}</Badge>
      </div>

      <Card className="mt-6 space-y-2">
        <p>
          <span className="text-muted">When:</span> {formatDateTime(pool.scheduled_at)}
        </p>
        <p>
          <span className="text-muted">Entry:</span> {formatINR(Number(pool.entry_fee))}
        </p>
        <p>
          <span className="text-muted">Per kill:</span>{" "}
          {formatINR(Number(pool.per_kill_reward))}
        </p>
        <p>
          <span className="text-muted">Slots:</span> {filled}/{MAX_PLAYERS}
        </p>
      </Card>

      {myReg && (
        <Card className="mt-6">
          <p className="font-medium text-accent">You are registered</p>
          <p className="text-sm text-muted">
            UID: {myReg.ff_uid} · Name: {myReg.ff_name}
          </p>
          {["full", "live", "completed"].includes(pool.status) && pool.status !== "cancelled" && (
            <Link
              href={`/pools/${id}/room`}
              className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm text-white hover:bg-primary-hover"
            >
              Open Join Room page
            </Link>
          )}
        </Card>
      )}

      {canJoin && (
        <Card className="mt-6">
          <h2 className="mb-4 font-semibold">Join this pool</h2>
          <JoinPoolForm
            poolId={id}
            defaultUid={profile.ff_uid}
            defaultName={profile.ff_name}
            entryFee={Number(pool.entry_fee)}
          />
        </Card>
      )}

      {!profile && pool.status === "open" && (
        <Card className="mt-6">
          <p className="text-muted">
            <Link href="/login" className="text-primary hover:underline">
              Log in
            </Link>{" "}
            to join this pool.
          </p>
        </Card>
      )}

      {pool.status === "cancelled" && (
        <Card className="mt-6 border-red-500/30">
          <p className="text-red-400">This match was cancelled. Entry fees refunded to wallet.</p>
        </Card>
      )}
    </div>
  );
}
