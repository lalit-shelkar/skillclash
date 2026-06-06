"use client";

import { useState } from "react";
import { joinPool } from "@/app/actions/pools";
import { Button, Input, Label, Alert } from "@/components/ui";

export function JoinPoolForm({
  poolId,
  defaultUid,
  defaultName,
  entryFee,
}: {
  poolId: string;
  defaultUid: string;
  defaultName: string;
  entryFee: number;
}) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError("");
    setLoading(true);
    const result = await joinPool(poolId, formData);
    setLoading(false);
    if (result.error) setError(result.error);
    else window.location.reload();
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <p className="text-sm text-muted">
        Entry fee ₹{entryFee} will be deducted from your wallet. No refund if you
        do not join the room.
      </p>
      <div>
        <Label>Free Fire UID (for this match)</Label>
        <Input name="ff_uid" defaultValue={defaultUid} required />
      </div>
      <div>
        <Label>In-game name (for this match)</Label>
        <Input name="ff_name" defaultValue={defaultName} required />
      </div>
      {error && <Alert message={error} />}
      <Button type="submit" disabled={loading}>
        {loading ? "Joining…" : `Join pool — ₹${entryFee}`}
      </Button>
    </form>
  );
}
