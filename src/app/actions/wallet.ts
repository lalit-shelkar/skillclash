"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { MIN_WALLET_TOPUP, MIN_WITHDRAWAL } from "@/lib/constants";
import { revalidatePath } from "next/cache";
import Razorpay from "razorpay";
import crypto from "crypto";

function getRazorpay() {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });
}

export async function createTopUpOrder(amount: number) {
  if (amount < MIN_WALLET_TOPUP) {
    return { error: `Minimum top-up is ₹${MIN_WALLET_TOPUP}.` };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return { error: "Payment not configured. Contact admin." };
  }

  try {
    const razorpay = getRazorpay();
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `wallet_${user.id.slice(0, 8)}_${Date.now()}`,
      notes: { user_id: user.id, type: "wallet_topup" },
    });

    const admin = createAdminClient();
    await admin.from("wallet_transactions").insert({
      user_id: user.id,
      amount,
      type: "deposit",
      status: "pending",
      reference_id: order.id,
      description: "Wallet top-up",
    });

    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    };
  } catch (e) {
    console.error(e);
    return { error: "Could not create payment order." };
  }
}

export async function verifyTopUpPayment(
  orderId: string,
  paymentId: string,
  signature: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  if (expected !== signature) {
    return { error: "Invalid payment signature." };
  }

  const admin = createAdminClient();

  const { data: tx } = await admin
    .from("wallet_transactions")
    .select("*")
    .eq("reference_id", orderId)
    .eq("user_id", user.id)
    .eq("status", "pending")
    .single();

  if (!tx) return { error: "Transaction not found." };

  const amount = Number(tx.amount);

  const { data: profile } = await admin
    .from("profiles")
    .select("wallet_balance")
    .eq("id", user.id)
    .single();

  const newBalance = Number(profile?.wallet_balance ?? 0) + amount;

  await admin
    .from("profiles")
    .update({ wallet_balance: newBalance })
    .eq("id", user.id);

  await admin
    .from("wallet_transactions")
    .update({ status: "completed", description: `Wallet top-up (${paymentId})` })
    .eq("id", tx.id);

  revalidatePath("/wallet");
  revalidatePath("/dashboard");
  return { success: true, balance: newBalance };
}

export async function requestWithdrawal(formData: FormData) {
  const amount = Number(formData.get("amount"));
  const upiId = String(formData.get("upi_id")).trim();

  if (!upiId) return { error: "UPI ID required." };
  if (amount < MIN_WITHDRAWAL) {
    return { error: `Minimum withdrawal is ₹${MIN_WITHDRAWAL}.` };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("wallet_balance")
    .eq("id", user.id)
    .single();

  const balance = Number(profile?.wallet_balance ?? 0);
  if (amount > balance) return { error: "Insufficient wallet balance." };

  const { data: pending } = await admin
    .from("withdrawal_requests")
    .select("id")
    .eq("user_id", user.id)
    .eq("status", "pending");

  if (pending && pending.length > 0) {
    return { error: "You already have a pending withdrawal request." };
  }

  await admin
    .from("profiles")
    .update({ wallet_balance: balance - amount })
    .eq("id", user.id);

  await admin.from("withdrawal_requests").insert({
    user_id: user.id,
    amount,
    upi_id: upiId,
    status: "pending",
  });

  await admin.from("wallet_transactions").insert({
    user_id: user.id,
    amount: -amount,
    type: "withdrawal",
    status: "pending",
    description: `Withdrawal request to ${upiId}`,
  });

  revalidatePath("/wallet");
  return { success: true };
}
