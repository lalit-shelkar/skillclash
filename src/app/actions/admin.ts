"use server";

import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  ENTRY_FEE,
  PER_KILL_REWARD,
  MAX_PLAYERS,
} from "@/lib/constants";
import { defaultRoomVisibleAt } from "@/lib/pool-utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createPool(formData: FormData) {
  await requireAdmin();
  const admin = createAdminClient();

  const title = String(formData.get("title")).trim();
  const scheduledAt = String(formData.get("scheduled_at"));
  const entryFee = Number(formData.get("entry_fee")) || ENTRY_FEE;
  const perKill = Number(formData.get("per_kill_reward")) || PER_KILL_REWARD;

  if (!title || !scheduledAt) return;

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const scheduled = new Date(scheduledAt).toISOString();

  await admin.from("pools").insert({
    title,
    scheduled_at: scheduled,
    entry_fee: entryFee,
    per_kill_reward: perKill,
    max_players: MAX_PLAYERS,
    status: "open",
    room_visible_at: defaultRoomVisibleAt(scheduled),
    created_by: user?.id ?? null,
  });

  revalidatePath("/admin");
  revalidatePath("/pools");
  redirect("/admin");
}

export async function updatePoolRoom(formData: FormData) {
  await requireAdmin();
  const poolId = String(formData.get("pool_id"));
  const roomId = String(formData.get("room_id")).trim();
  const roomPassword = String(formData.get("room_password")).trim();

  if (!poolId || !roomId || !roomPassword) return;

  const admin = createAdminClient();
  const { data: pool } = await admin
    .from("pools")
    .select("scheduled_at")
    .eq("id", poolId)
    .single();

  if (!pool) return;

  await admin
    .from("pools")
    .update({
      room_id: roomId,
      room_password: roomPassword,
      room_visible_at: defaultRoomVisibleAt(pool.scheduled_at),
      status: "full",
    })
    .eq("id", poolId);

  revalidatePath(`/admin/pools/${poolId}`);
  revalidatePath(`/pools/${poolId}/room`);
  redirect(`/admin/pools/${poolId}`);
}

export async function setPoolLive(formData: FormData) {
  await requireAdmin();
  const poolId = String(formData.get("pool_id"));
  const admin = createAdminClient();
  await admin.from("pools").update({ status: "live" }).eq("id", poolId);
  revalidatePath(`/admin/pools/${poolId}`);
  redirect(`/admin/pools/${poolId}`);
}

export async function cancelPool(formData: FormData) {
  const poolId = String(formData.get("pool_id"));
  await cancelPoolAndRefund(poolId);
  redirect("/admin");
}

export async function cancelPoolAndRefund(poolId: string) {
  await requireAdmin();
  const admin = createAdminClient();

  const { data: pool } = await admin
    .from("pools")
    .select("*")
    .eq("id", poolId)
    .single();

  if (!pool) return { error: "Pool not found." };
  if (pool.status === "cancelled") return { error: "Already cancelled." };

  const { data: registrations } = await admin
    .from("pool_registrations")
    .select("*")
    .eq("pool_id", poolId);

  for (const reg of registrations ?? []) {
    const fee = Number(reg.entry_fee_paid);
    const { data: profile } = await admin
      .from("profiles")
      .select("wallet_balance")
      .eq("id", reg.user_id)
      .single();

    const balance = Number(profile?.wallet_balance ?? 0);
    await admin
      .from("profiles")
      .update({ wallet_balance: balance + fee })
      .eq("id", reg.user_id);

    await admin.from("wallet_transactions").insert({
      user_id: reg.user_id,
      amount: fee,
      type: "refund",
      status: "completed",
      pool_id: poolId,
      description: `Full refund — match cancelled: ${pool.title}`,
    });
  }

  await admin.from("pools").update({ status: "cancelled" }).eq("id", poolId);

  revalidatePath("/admin");
  revalidatePath("/pools");
  return { success: true, refunded: registrations?.length ?? 0 };
}

export async function submitMatchResults(
  poolId: string,
  results: { userId: string; kills: number }[]
) {
  await requireAdmin();
  const admin = createAdminClient();

  const { data: pool } = await admin
    .from("pools")
    .select("*")
    .eq("id", poolId)
    .single();

  if (!pool) return { error: "Pool not found." };

  const perKill = Number(pool.per_kill_reward);

  for (const { userId, kills } of results) {
    const reward = kills * perKill;

    await admin.from("match_results").upsert(
      {
        pool_id: poolId,
        user_id: userId,
        kills,
        reward_amount: reward,
      },
      { onConflict: "pool_id,user_id" }
    );

    if (reward > 0) {
      const { data: profile } = await admin
        .from("profiles")
        .select("wallet_balance")
        .eq("id", userId)
        .single();

      const balance = Number(profile?.wallet_balance ?? 0);
      await admin
        .from("profiles")
        .update({ wallet_balance: balance + reward })
        .eq("id", userId);

      await admin.from("wallet_transactions").insert({
        user_id: userId,
        amount: reward,
        type: "kill_reward",
        status: "completed",
        pool_id: poolId,
        description: `${kills} kills × ₹${perKill}`,
      });
    }
  }

  await admin.from("pools").update({ status: "completed" }).eq("id", poolId);

  revalidatePath(`/admin/pools/${poolId}`);
  revalidatePath("/pools");
  return { success: true };
}

export async function approveWithdrawal(formData: FormData) {
  await processWithdrawal(String(formData.get("request_id")), "approved");
  redirect("/admin/withdrawals");
}

export async function rejectWithdrawal(formData: FormData) {
  await processWithdrawal(
    String(formData.get("request_id")),
    "rejected",
    "Rejected by admin"
  );
  redirect("/admin/withdrawals");
}

export async function promoteAdminAction(formData: FormData) {
  await promoteToAdmin(String(formData.get("user_id")));
  redirect("/admin/users");
}

async function processWithdrawal(
  requestId: string,
  action: "approved" | "rejected",
  note?: string
) {
  await requireAdmin();
  const admin = createAdminClient();

  const { data: req } = await admin
    .from("withdrawal_requests")
    .select("*")
    .eq("id", requestId)
    .single();

  if (!req || req.status !== "pending") {
    return { error: "Request not found or already processed." };
  }

  if (action === "rejected") {
    const { data: profile } = await admin
      .from("profiles")
      .select("wallet_balance")
      .eq("id", req.user_id)
      .single();

    await admin
      .from("profiles")
      .update({
        wallet_balance: Number(profile?.wallet_balance ?? 0) + Number(req.amount),
      })
      .eq("id", req.user_id);

    await admin
      .from("withdrawal_requests")
      .update({ status: "rejected", admin_note: note ?? null })
      .eq("id", requestId);

    await admin.from("wallet_transactions").insert({
      user_id: req.user_id,
      amount: Number(req.amount),
      type: "refund",
      status: "completed",
      description: "Withdrawal rejected — amount returned",
    });
  } else {
    await admin
      .from("withdrawal_requests")
      .update({ status: "approved", admin_note: note ?? null })
      .eq("id", requestId);

    await admin
      .from("wallet_transactions")
      .update({ status: "completed", description: "Withdrawal paid via UPI" })
      .eq("user_id", req.user_id)
      .eq("type", "withdrawal")
      .eq("status", "pending");
  }

  revalidatePath("/admin/withdrawals");
  revalidatePath("/wallet");
  return { success: true };
}

export async function promoteToAdmin(userId: string) {
  await requireAdmin();
  const admin = createAdminClient();
  await admin.from("profiles").update({ role: "admin" }).eq("id", userId);
  revalidatePath("/admin/users");
  return { success: true };
}
