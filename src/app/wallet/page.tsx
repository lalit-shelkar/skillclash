import { requireAuth, getProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui";
import { WalletTopUp } from "@/components/WalletTopUp";
import { WithdrawForm } from "@/components/WithdrawForm";
import { formatINR } from "@/lib/pool-utils";

export default async function WalletPage() {
  await requireAuth();
  const profile = await getProfile();
  const supabase = await createClient();

  const { data: transactions } = await supabase
    .from("wallet_transactions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">Wallet</h1>
      <p className="mt-2 text-4xl font-bold text-accent">
        {formatINR(Number(profile?.wallet_balance ?? 0))}
      </p>

      <Card className="mt-8">
        <h2 className="font-semibold">Add money</h2>
        <div className="mt-4">
          <WalletTopUp />
        </div>
      </Card>

      <Card className="mt-8">
        <h2 className="font-semibold">Withdraw to UPI</h2>
        <WithdrawForm />
      </Card>

      <section className="mt-10">
        <h2 className="font-semibold">Recent transactions</h2>
        <ul className="mt-4 space-y-2">
          {transactions?.map((tx) => (
            <li
              key={tx.id}
              className="flex justify-between border-b border-card-border py-2 text-sm"
            >
              <span className="text-muted">
                {tx.description || tx.type} · {tx.status}
              </span>
              <span className={Number(tx.amount) >= 0 ? "text-accent" : "text-foreground"}>
                {Number(tx.amount) >= 0 ? "+" : ""}
                {formatINR(Number(tx.amount))}
              </span>
            </li>
          ))}
          {!transactions?.length && (
            <p className="text-muted text-sm">No transactions yet.</p>
          )}
        </ul>
      </section>
    </div>
  );
}
