import Link from "next/link";
import { ENTRY_FEE, PER_KILL_REWARD, MAX_PLAYERS, GAME_NAME } from "@/lib/constants";

export default function HomePage() {
  return (
    <div className="gradient-hero">
      <section className="mx-auto max-w-6xl px-4 py-20 text-center">
        <p className="mb-3 text-sm font-medium uppercase tracking-widest text-accent">
          {GAME_NAME} · India
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          Compete in <span className="text-primary">50-player</span> custom rooms
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
          Register for SkillClash pools, pay entry from your wallet, and get room ID
          & password on the site before match time. Earn ₹{PER_KILL_REWARD} per kill —
          no Booyah prize, skill-based rewards only.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link
            href="/signup"
            className="rounded-lg bg-primary px-8 py-3 font-semibold text-white hover:bg-primary-hover"
          >
            Create account
          </Link>
          <Link
            href="/pools"
            className="rounded-lg border border-card-border px-8 py-3 font-semibold hover:bg-card"
          >
            View pools
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-20 sm:grid-cols-3">
        <div className="glass-card p-6 text-center">
          <p className="text-3xl font-bold text-primary">₹{ENTRY_FEE}</p>
          <p className="mt-2 text-muted">Entry per pool</p>
        </div>
        <div className="glass-card p-6 text-center">
          <p className="text-3xl font-bold text-accent">₹{PER_KILL_REWARD}</p>
          <p className="mt-2 text-muted">Per kill reward</p>
        </div>
        <div className="glass-card p-6 text-center">
          <p className="text-3xl font-bold">{MAX_PLAYERS}</p>
          <p className="mt-2 text-muted">Players per pool</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20">
        <h2 className="mb-6 text-center text-2xl font-bold">How it works</h2>
        <ol className="space-y-4 text-muted">
          <li className="glass-card p-4">
            <strong className="text-foreground">1. Sign up</strong> — Email, password,
            FF UID & name. Must be 18+.
          </li>
          <li className="glass-card p-4">
            <strong className="text-foreground">2. Top up wallet</strong> — Pay online
            (UPI/card via Razorpay).
          </li>
          <li className="glass-card p-4">
            <strong className="text-foreground">3. Join a pool</strong> — ₹{ENTRY_FEE}{" "}
            deducted when you register (50 slots max).
          </li>
          <li className="glass-card p-4">
            <strong className="text-foreground">4. Join room page</strong> — Room code &
            password appear 10 minutes before match (on website only).
          </li>
          <li className="glass-card p-4">
            <strong className="text-foreground">5. Results</strong> — Admin posts kills
            within ~1 hour; rewards go to your wallet.
          </li>
        </ol>
        <p className="mt-6 text-center text-sm text-muted">
          <Link href="/rules" className="text-primary hover:underline">
            Read full rules & refund policy
          </Link>
        </p>
      </section>
    </div>
  );
}
