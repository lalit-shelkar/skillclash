import { ENTRY_FEE, PER_KILL_REWARD, MAX_PLAYERS } from "@/lib/constants";

export default function RulesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">Rules & policies</h1>
      <div className="mt-8 space-y-6 text-muted">
        <section className="glass-card p-6">
          <h2 className="text-lg font-semibold text-foreground">Eligibility</h2>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>You must be 18 years or older.</li>
            <li>Free Fire (India) custom room matches only.</li>
            <li>One account per person; accurate UID and in-game name when joining a pool.</li>
          </ul>
        </section>
        <section className="glass-card p-6">
          <h2 className="text-lg font-semibold text-foreground">Pools</h2>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>Each pool has exactly {MAX_PLAYERS} slots.</li>
            <li>Entry fee: ₹{ENTRY_FEE} (deducted from wallet when you join).</li>
            <li>Reward: ₹{PER_KILL_REWARD} per kill only — no Booyah / placement prize.</li>
            <li>Room ID and password appear on the Join Room page 10 minutes before start.</li>
          </ul>
        </section>
        <section className="glass-card p-6">
          <h2 className="text-lg font-semibold text-foreground">Refunds</h2>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>
              <strong className="text-foreground">No refund</strong> if you paid but did
              not join the custom room or were disqualified for rule violations.
            </li>
            <li>
              <strong className="text-foreground">Full refund</strong> to your wallet if
              the match is cancelled by SkillClash (e.g. server issues, not enough players
              — admin decision).
            </li>
          </ul>
        </section>
        <section className="glass-card p-6">
          <h2 className="text-lg font-semibold text-foreground">Wallet & withdrawals</h2>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>Top up online only (UPI/card).</li>
            <li>Kill rewards credited after admin publishes results (typically within 1 hour).</li>
            <li>Withdraw to UPI — processed manually by admin after approval.</li>
          </ul>
        </section>
        <section className="glass-card p-6">
          <h2 className="text-lg font-semibold text-foreground">Fair play</h2>
          <p className="mt-2">
            Hacking, teaming abuse, or wrong UID may lead to disqualification without
            refund. Admin decisions on results are final after review.
          </p>
        </section>
      </div>
    </div>
  );
}
