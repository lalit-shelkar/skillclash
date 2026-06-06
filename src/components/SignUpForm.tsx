"use client";

import { useState } from "react";
import Link from "next/link";
import { signUp } from "@/app/actions/auth";
import { Button, Input, Label, Alert } from "@/components/ui";

export function SignUpForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError("");
    setLoading(true);
    const result = await signUp(formData);
    setLoading(false);
    if (result?.error) setError(result.error);
  }

  return (
    <form action={handleSubmit} className="mt-6 space-y-4">
      <div>
        <Label>Email</Label>
        <Input
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="e.g. lalitverma@gmail.com"
        />
        <p className="mt-1 text-xs text-muted">
          Gmail: use at least 6 characters before @ (e.g. lalit01@gmail.com, not lalit@gmail.com).
        </p>
      </div>
      <div>
        <Label>Password (min 6 characters)</Label>
        <Input name="password" type="password" required minLength={6} autoComplete="new-password" />
      </div>
      <div>
        <Label>Free Fire UID</Label>
        <Input name="ff_uid" required placeholder="e.g. 1234567890" />
      </div>
      <div>
        <Label>In-game name</Label>
        <Input name="ff_name" required placeholder="Your FF name" />
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="age_confirmed" required className="mt-1" />
        <span>
          I confirm I am <strong>18 years or older</strong> and agree to the{" "}
          <Link href="/rules" className="text-primary hover:underline">
            rules
          </Link>
          .
        </span>
      </label>
      {error && <Alert message={error} />}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating…" : "Create account"}
      </Button>
    </form>
  );
}
