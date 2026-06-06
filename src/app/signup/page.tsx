import Link from "next/link";
import { SignUpForm } from "@/components/SignUpForm";
import { Card } from "@/components/ui";

export default function SignUpPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Card>
        <h1 className="text-2xl font-bold">Sign up</h1>
        <p className="mt-1 text-sm text-muted">Free Fire players · 18+ only</p>
        <SignUpForm />
        <p className="mt-4 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}
