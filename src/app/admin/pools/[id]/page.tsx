import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, Badge, Input, Label, Button } from "@/components/ui";
import { ResultsForm } from "@/components/admin/ResultsForm";
import { updatePoolRoom, setPoolLive, cancelPool } from "@/app/actions/admin";
import { formatDateTime } from "@/lib/pool-utils";
import { MAX_PLAYERS } from "@/lib/constants";

export default async function AdminPoolPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: pool } = await supabase.from("pools").select("*").eq("id", id).single();
  if (!pool) notFound();

  const { data: registrations } = await supabase
    .from("pool_registrations")
    .select("*")
    .eq("pool_id", id)
    .order("created_at");

  const { data: results } = await supabase
    .from("match_results")
    .select("*")
    .eq("pool_id", id);

  return (
    <div>
      <Link href="/admin" className="text-sm text-primary hover:underline">
        ← Admin
      </Link>
      <h1 className="mt-2 text-2xl font-bold">{pool.title}</h1>
      <Badge>{pool.status}</Badge>
      <p className="text-muted">{formatDateTime(pool.scheduled_at)}</p>

      <Card className="mt-6">
        <h2 className="font-semibold">
          Registered players ({registrations?.length ?? 0}/{MAX_PLAYERS})
        </h2>
        <ul className="mt-3 max-h-60 overflow-y-auto text-sm">
          {registrations?.map((r) => (
            <li key={r.id} className="border-b border-card-border py-1 font-mono">
              {r.ff_name} · {r.ff_uid}
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-6">
        <h2 className="font-semibold">Room ID & password</h2>
        <p className="text-xs text-muted mb-4">
          Players see these on Join Room page 10 min before match.
        </p>
        <form action={updatePoolRoom} className="space-y-3">
          <input type="hidden" name="pool_id" value={id} />
          <div>
            <Label>Room ID</Label>
            <Input name="room_id" defaultValue={pool.room_id ?? ""} required />
          </div>
          <div>
            <Label>Password</Label>
            <Input name="room_password" defaultValue={pool.room_password ?? ""} required />
          </div>
          <Button type="submit">Save room details</Button>
        </form>
        {pool.room_id && (
          <p className="mt-3 text-sm text-accent">
            Current: {pool.room_id} / {pool.room_password}
          </p>
        )}
      </Card>

      <Card className="mt-6 flex flex-wrap gap-3">
        <form action={setPoolLive}>
          <input type="hidden" name="pool_id" value={id} />
          <Button type="submit" variant="secondary">
            Mark live
          </Button>
        </form>
        <form action={cancelPool}>
          <input type="hidden" name="pool_id" value={id} />
          <Button type="submit" variant="danger">
            Cancel match & full refund
          </Button>
        </form>
      </Card>

      <Card className="mt-6">
        <h2 className="font-semibold">Match results</h2>
        {pool.status === "completed" && results?.length ? (
          <ul className="mt-3 text-sm">
            {results.map((r) => (
              <li key={r.id}>
                User {r.user_id.slice(0, 8)}… — {r.kills} kills — ₹{r.reward_amount}
              </li>
            ))}
          </ul>
        ) : registrations?.length ? (
          <div className="mt-4">
            <ResultsForm
              poolId={id}
              perKill={Number(pool.per_kill_reward)}
              players={registrations.map((r) => ({
                user_id: r.user_id,
                ff_name: r.ff_name,
                ff_uid: r.ff_uid,
              }))}
            />
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted">No players registered yet.</p>
        )}
      </Card>
    </div>
  );
}
