import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, Badge } from "@/components/ui";
import { formatDateTime } from "@/lib/pool-utils";
import { MAX_PLAYERS } from "@/lib/constants";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: pools } = await supabase
    .from("pools")
    .select("*")
    .order("scheduled_at", { ascending: false })
    .limit(20);

  return (
    <div>
      <h1 className="text-2xl font-bold">Admin dashboard</h1>
      <p className="text-muted">Manage pools, room details, results, refunds</p>

      <div className="mt-8 space-y-3">
        {pools?.map((pool) => (
          <Card key={pool.id} className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-semibold">{pool.title}</span>
              <Badge className="ml-2">{pool.status}</Badge>
              <p className="text-sm text-muted">{formatDateTime(pool.scheduled_at)}</p>
            </div>
            <Link
              href={`/admin/pools/${pool.id}`}
              className="text-sm text-primary hover:underline"
            >
              Manage →
            </Link>
          </Card>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">
        Each pool supports up to {MAX_PLAYERS} players. Cancel match for full wallet refund.
      </p>
    </div>
  );
}
