import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/auth";
import { Card, Badge } from "@/components/ui";
import { formatINR, formatDateTime } from "@/lib/pool-utils";
import { MAX_PLAYERS } from "@/lib/constants";

export default async function PoolsPage() {
  const profile = await getProfile();
  const supabase = await createClient();

  const { data: pools } = await supabase
    .from("pools")
    .select("*")
    .neq("status", "draft")
    .order("scheduled_at", { ascending: true });

  const poolIds = pools?.map((p) => p.id) ?? [];
  let counts: Record<string, number> = {};

  if (poolIds.length > 0) {
    const { data: regs } = await supabase
      .from("pool_registrations")
      .select("pool_id")
      .in("pool_id", poolIds);
    counts = (regs ?? []).reduce(
      (acc, r) => {
        acc[r.pool_id] = (acc[r.pool_id] ?? 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Pools</h1>
      <p className="text-muted">Free Fire · 50 players · ₹10 entry · ₹7/kill</p>

      <div className="mt-8 grid gap-4">
        {pools?.map((pool) => {
          const filled = counts[pool.id] ?? 0;
          return (
            <Card key={pool.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold">{pool.title}</h2>
                  <Badge
                    variant={
                      pool.status === "cancelled"
                        ? "danger"
                        : pool.status === "open"
                          ? "success"
                          : "default"
                    }
                  >
                    {pool.status}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {formatDateTime(pool.scheduled_at)} · Entry {formatINR(Number(pool.entry_fee))} ·{" "}
                  {formatINR(Number(pool.per_kill_reward))}/kill
                </p>
                <p className="text-sm">
                  Slots: {filled}/{MAX_PLAYERS}
                </p>
              </div>
              <Link
                href={`/pools/${pool.id}`}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
              >
                {profile ? "View / Join" : "View"}
              </Link>
            </Card>
          );
        })}
        {!pools?.length && (
          <p className="text-muted">No pools scheduled. Check back later.</p>
        )}
      </div>
    </div>
  );
}
