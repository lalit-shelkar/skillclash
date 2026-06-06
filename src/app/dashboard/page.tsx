import Link from "next/link";
import { requireAuth, getProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Card, Badge } from "@/components/ui";
import { formatINR, formatDateTime } from "@/lib/pool-utils";

export default async function DashboardPage() {
  await requireAuth();
  const profile = await getProfile();
  const supabase = await createClient();

  const { data: registrations } = await supabase
    .from("pool_registrations")
    .select("*, pools(*)")
    .eq("user_id", profile!.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const { data: openPools } = await supabase
    .from("pools")
    .select("*")
    .in("status", ["open", "full", "live"])
    .order("scheduled_at", { ascending: true })
    .limit(5);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p className="text-muted">Welcome, {profile?.ff_name || profile?.email}</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">Wallet balance</p>
          <p className="text-3xl font-bold text-accent">
            {formatINR(Number(profile?.wallet_balance ?? 0))}
          </p>
          <Link href="/wallet" className="mt-2 inline-block text-sm text-primary hover:underline">
            Manage wallet →
          </Link>
        </Card>
        <Card>
          <p className="text-sm text-muted">FF UID</p>
          <p className="font-mono text-lg">{profile?.ff_uid || "—"}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Account</p>
          <p className="truncate text-lg">{profile?.email}</p>
          <Link href="/profile" className="mt-2 inline-block text-sm text-primary hover:underline">
            Edit profile →
          </Link>
        </Card>
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Open pools</h2>
          <Link href="/pools" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {openPools?.map((pool) => (
            <Card key={pool.id}>
              <div className="flex justify-between">
                <h3 className="font-semibold">{pool.title}</h3>
                <Badge>{pool.status}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted">{formatDateTime(pool.scheduled_at)}</p>
              <Link
                href={`/pools/${pool.id}`}
                className="mt-3 inline-block text-sm text-primary hover:underline"
              >
                View pool →
              </Link>
            </Card>
          ))}
          {!openPools?.length && (
            <p className="text-muted">No open pools right now. Check back soon.</p>
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Your registrations</h2>
        <div className="mt-4 space-y-3">
          {registrations?.map((reg) => {
            const pool = reg.pools as { id: string; title: string; status: string; scheduled_at: string };
            return (
              <Card key={reg.id} className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{pool?.title}</p>
                  <p className="text-sm text-muted">
                    {pool && formatDateTime(pool.scheduled_at)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Badge>{pool?.status}</Badge>
                  {pool && ["full", "live"].includes(pool.status) && (
                    <Link
                      href={`/pools/${pool.id}/room`}
                      className="rounded-lg bg-primary px-3 py-1 text-sm text-white hover:bg-primary-hover"
                    >
                      Join room
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
          {!registrations?.length && (
            <p className="text-muted">You have not joined any pools yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
