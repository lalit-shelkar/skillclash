import { createClient } from "@/lib/supabase/server";
import { promoteAdminAction } from "@/app/actions/admin";
import { Card, Badge, Button } from "@/components/ui";

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const { data: users } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div>
      <h1 className="text-2xl font-bold">Users</h1>
      <p className="text-sm text-muted">
        Promote trusted users to admin (multiple admins supported). Or set ADMIN_EMAILS in env.
      </p>
      <div className="mt-6 space-y-3">
        {users?.map((u) => (
          <Card key={u.id} className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-medium">{u.ff_name || u.email}</p>
              <p className="text-sm text-muted">
                {u.email} · Wallet ₹{Number(u.wallet_balance).toFixed(0)}
              </p>
              <Badge variant={u.role === "admin" ? "success" : "default"}>{u.role}</Badge>
            </div>
            {u.role !== "admin" && (
              <form action={promoteAdminAction}>
                <input type="hidden" name="user_id" value={u.id} />
                <Button type="submit" variant="secondary">
                  Make admin
                </Button>
              </form>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
