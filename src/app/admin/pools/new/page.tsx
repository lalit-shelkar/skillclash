import { createPool } from "@/app/actions/admin";
import { Card, Input, Label, Button } from "@/components/ui";
import { ENTRY_FEE, PER_KILL_REWARD } from "@/lib/constants";

export default function NewPoolPage() {
  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold">Create pool</h1>
      <Card className="mt-6">
        <form action={createPool} className="space-y-4">
          <div>
            <Label>Title</Label>
            <Input name="title" required placeholder="Evening BR — 7 PM" />
          </div>
          <div>
            <Label>Match date & time</Label>
            <Input name="scheduled_at" type="datetime-local" required />
          </div>
          <div>
            <Label>Entry fee (₹)</Label>
            <Input name="entry_fee" type="number" defaultValue={ENTRY_FEE} />
          </div>
          <div>
            <Label>Per kill reward (₹)</Label>
            <Input name="per_kill_reward" type="number" defaultValue={PER_KILL_REWARD} />
          </div>
          <p className="text-xs text-muted">Max 50 players. Room visible 10 min before start.</p>
          <Button type="submit">Create open pool</Button>
        </form>
      </Card>
    </div>
  );
}
