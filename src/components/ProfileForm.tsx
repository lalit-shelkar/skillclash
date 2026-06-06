"use client";

import { useState } from "react";
import { updateProfile } from "@/app/actions/auth";
import { Button, Input, Label, Alert } from "@/components/ui";

export function ProfileForm({
  ffUid,
  ffName,
}: {
  ffUid: string;
  ffName: string;
}) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError("");
    setSuccess(false);
    setLoading(true);
    const result = await updateProfile(formData);
    setLoading(false);
    if (result.error) setError(result.error);
    else setSuccess(true);
  }

  return (
    <form action={handleSubmit} className="mt-6 space-y-4">
      <div>
        <Label>Free Fire UID</Label>
        <Input name="ff_uid" defaultValue={ffUid} required />
      </div>
      <div>
        <Label>In-game name</Label>
        <Input name="ff_name" defaultValue={ffName} required />
      </div>
      {error && <Alert message={error} />}
      {success && <Alert message="Profile saved." type="success" />}
      <Button type="submit" disabled={loading}>
        {loading ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}
