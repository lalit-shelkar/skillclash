import { requireAuth, getProfile } from "@/lib/auth";
import { ProfileForm } from "@/components/ProfileForm";
import { Card } from "@/components/ui";

export default async function ProfilePage() {
  await requireAuth();
  const profile = await getProfile();

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-3xl font-bold">Profile</h1>
      <Card className="mt-6">
        <p className="text-sm text-muted">Email (cannot change here)</p>
        <p className="font-medium">{profile?.email}</p>
        <ProfileForm ffUid={profile?.ff_uid ?? ""} ffName={profile?.ff_name ?? ""} />
      </Card>
    </div>
  );
}
