import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap gap-4 border-b border-card-border pb-4">
        <Link href="/admin" className="font-bold text-accent">
          Admin
        </Link>
        <Link href="/admin/pools/new" className="text-sm text-muted hover:text-foreground">
          New pool
        </Link>
        <Link href="/admin/withdrawals" className="text-sm text-muted hover:text-foreground">
          Withdrawals
        </Link>
        <Link href="/admin/users" className="text-sm text-muted hover:text-foreground">
          Users & admins
        </Link>
      </div>
      {children}
    </div>
  );
}
