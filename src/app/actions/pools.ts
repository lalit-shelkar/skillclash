"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ENTRY_FEE, MAX_PLAYERS } from "@/lib/constants";
import { revalidatePath } from "next/cache";

export async function joinPool(poolId: string, formData: FormData) {
  const ffUid = String(formData.get("ff_uid")).trim();
  const ffName = String(formData.get("ff_name")).trim();

  if (!ffUid || !ffName) {
    return { error: "Free Fire UID and in-game name required for this pool." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const admin = createAdminClient();

  const { data: profile } = await admin
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile?.age_confirmed_at) {
    return { error: "You must confirm you are 18+ to join pools." };
  }

  const { data: pool } = await admin
    .from("pools")
    .select("*")
    .eq("id", poolId)
    .single();

  if (!pool || pool.status !== "open") {
    return { error: "This pool is not open for registration." };
  }

  const { count } = await admin
    .from("pool_registrations")
    .select("*", { count: "exact", head: true })
    .eq("pool_id", poolId);

  if ((count ?? 0) >= MAX_PLAYERS) {
    return { error: "Pool is full (50/50)." };
  }

  const { data: existing } = await admin
    .from("pool_registrations")
    .select("id")
    .eq("pool_id", poolId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) return { error: "You are already registered in this pool." };

  const entryFee = Number(pool.entry_fee);
  const balance = Number(profile.wallet_balance);

  if (balance < entryFee) {
    return {
      error: `Insufficient wallet balance. Need ₹${entryFee}, you have ₹${balance.toFixed(0)}.`,
    };
  }

  await admin
    .from("profiles")
    .update({ wallet_balance: balance - entryFee })
    .eq("id", user.id);

  await admin.from("pool_registrations").insert({
    pool_id: poolId,
    user_id: user.id,
    ff_uid: ffUid,
    ff_name: ffName,
    entry_fee_paid: entryFee,
    status: "registered",
  });

  await admin.from("wallet_transactions").insert({
    user_id: user.id,
    amount: -entryFee,
    type: "entry_fee",
    status: "completed",
    pool_id: poolId,
    description: `Entry fee: ${pool.title}`,
  });

  const newCount = (count ?? 0) + 1;
  if (newCount >= MAX_PLAYERS) {
    await admin.from("pools").update({ status: "full" }).eq("id", poolId);
  }

  revalidatePath("/pools");
  revalidatePath(`/pools/${poolId}`);
  revalidatePath("/dashboard");
  revalidatePath("/wallet");
  return { success: true };
}
