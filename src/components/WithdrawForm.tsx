"use client";

import { useState } from "react";
import { requestWithdrawal } from "@/app/actions/wallet";
import { MIN_WITHDRAWAL } from "@/lib/constants";
import { Button, Input, Label, Alert } from "@/components/ui";

export function WithdrawForm() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError("");
    setSuccess("");
    setLoading(true);
    const result = await requestWithdrawal(formData);
    setLoading(false);
    if (result.error) setError(result.error);
    else {
      setSuccess("Withdrawal requested. Admin will process via UPI.");
      window.location.reload();
    }
  }

  return (
    <form action={handleSubmit} className="mt-4 space-y-4">
      <div>
        <Label>Amount (min ₹{MIN_WITHDRAWAL})</Label>
        <Input name="amount" type="number" min={MIN_WITHDRAWAL} required />
      </div>
      <div>
        <Label>UPI ID</Label>
        <Input name="upi_id" placeholder="yourname@upi" required />
      </div>
      {error && <Alert message={error} />}
      {success && <Alert message={success} type="success" />}
      <Button type="submit" variant="secondary" disabled={loading}>
        {loading ? "Submitting…" : "Request withdrawal"}
      </Button>
      <p className="text-xs text-muted">
        Admin approves and pays manually. Amount is held from wallet until processed.
      </p>
    </form>
  );
}
