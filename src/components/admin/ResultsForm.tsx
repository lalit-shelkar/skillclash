"use client";

import { useState } from "react";
import { submitMatchResults } from "@/app/actions/admin";
import { Button, Input, Alert } from "@/components/ui";

type Player = {
  user_id: string;
  ff_name: string;
  ff_uid: string;
};

export function ResultsForm({
  poolId,
  players,
  perKill,
}: {
  poolId: string;
  players: Player[];
  perKill: number;
}) {
  const [kills, setKills] = useState<Record<string, number>>(
    Object.fromEntries(players.map((p) => [p.user_id, 0]))
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError("");
    setLoading(true);
    const results = players.map((p) => ({
      userId: p.user_id,
      kills: kills[p.user_id] ?? 0,
    }));
    const res = await submitMatchResults(poolId, results);
    setLoading(false);
    if (res.error) setError(res.error);
    else window.location.reload();
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Per kill reward: ₹{perKill}. No Booyah prize — kills only.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-card-border text-left text-muted">
              <th className="py-2 pr-4">Player</th>
              <th className="py-2 pr-4">UID</th>
              <th className="py-2">Kills</th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.user_id} className="border-b border-card-border/50">
                <td className="py-2 pr-4">{p.ff_name}</td>
                <td className="py-2 pr-4 font-mono text-xs">{p.ff_uid}</td>
                <td className="py-2">
                  <Input
                    type="number"
                    min={0}
                    className="w-20"
                    value={kills[p.user_id]}
                    onChange={(e) =>
                      setKills((k) => ({
                        ...k,
                        [p.user_id]: Number(e.target.value),
                      }))
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {error && <Alert message={error} />}
      <Button type="button" onClick={handleSubmit} disabled={loading}>
        {loading ? "Saving…" : "Publish results & credit wallets"}
      </Button>
    </div>
  );
}
