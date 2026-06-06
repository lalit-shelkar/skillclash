import { createClient } from "@/lib/supabase/server";
import { approveWithdrawal, rejectWithdrawal } from "@/app/actions/admin";
import { Card, Button } from "@/components/ui";

export default async function AdminWithdrawalsPage() {
  const supabase = await createClient();
  const { data: requests } = await supabase
    .from("withdrawal_requests")
    .select("*, profiles(email, ff_name)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="text-2xl font-bold">Withdrawal requests</h1>
      <div className="mt-6 space-y-4">
        {requests?.map((req) => {
          const profile = req.profiles as { email: string; ff_name: string } | null;
          return (
            <Card key={req.id}>
              <p className="font-medium">
                ₹{req.amount} → {req.upi_id}
              </p>
              <p className="text-sm text-muted">
                {profile?.ff_name} ({profile?.email}) · {req.status}
              </p>
              {req.status === "pending" && (
                <div className="mt-3 flex gap-2">
                  <form action={approveWithdrawal}>
                    <input type="hidden" name="request_id" value={req.id} />
                    <Button type="submit">Approve (paid UPI)</Button>
                  </form>
                  <form action={rejectWithdrawal}>
                    <input type="hidden" name="request_id" value={req.id} />
                    <Button type="submit" variant="danger">
                      Reject & refund wallet
                    </Button>
                  </form>
                </div>
              )}
            </Card>
          );
        })}
        {!requests?.length && <p className="text-muted">No withdrawal requests.</p>}
      </div>
    </div>
  );
}
