import Link from "next/link";
import { getProfile } from "@/lib/auth";
import { signOut } from "@/app/actions/auth";

export async function Navbar() {
  const profile = await getProfile();

  return (
    <header className="border-b border-card-border bg-card/80 backdrop-blur sticky top-0 z-50">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold tracking-tight">
          <span className="text-primary">Skill</span>Clash
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {profile ? (
            <>
              <Link href="/dashboard" className="text-muted hover:text-foreground">
                Dashboard
              </Link>
              <Link href="/pools" className="text-muted hover:text-foreground">
                Pools
              </Link>
              <Link href="/wallet" className="text-muted hover:text-foreground">
                Wallet
              </Link>
              {profile.role === "admin" && (
                <Link href="/admin" className="text-accent hover:opacity-90">
                  Admin
                </Link>
              )}
              <span className="hidden sm:inline text-muted">
                ₹{Number(profile.wallet_balance).toFixed(0)}
              </span>
              <form action={signOut}>
                <button
                  type="submit"
                  className="rounded-lg border border-card-border px-3 py-1.5 hover:bg-card-border/50"
                >
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/rules" className="text-muted hover:text-foreground">
                Rules
              </Link>
              <Link
                href="/login"
                className="rounded-lg bg-primary px-4 py-2 font-medium text-white hover:bg-primary-hover"
              >
                Log in
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
