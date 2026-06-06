"use client";

import { useState } from "react";
import { createTopUpOrder, verifyTopUpPayment } from "@/app/actions/wallet";
import { MIN_WALLET_TOPUP } from "@/lib/constants";
import { Button, Input, Label, Alert } from "@/components/ui";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export function WalletTopUp() {
  const [amount, setAmount] = useState(String(MIN_WALLET_TOPUP));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  async function handleTopUp() {
    setError("");
    setSuccess("");
    setLoading(true);

    const num = Number(amount);
    const result = await createTopUpOrder(num);

    if ("error" in result && result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    if (!result.orderId || !result.keyId) {
      setError("Payment setup failed.");
      setLoading(false);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => {
      const rzp = new window.Razorpay({
        key: result.keyId,
        amount: result.amount,
        currency: result.currency,
        name: "SkillClash",
        description: "Wallet top-up",
        order_id: result.orderId,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verify = await verifyTopUpPayment(
            response.razorpay_order_id,
            response.razorpay_payment_id,
            response.razorpay_signature
          );
          if (verify.error) setError(verify.error);
          else {
            setSuccess(`Added ₹${num} to wallet. New balance: ₹${verify.balance?.toFixed(0)}`);
            window.location.reload();
          }
          setLoading(false);
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });
      rzp.open();
    };
    script.onerror = () => {
      setError("Could not load payment gateway.");
      setLoading(false);
    };
    document.body.appendChild(script);
  }

  return (
    <div className="space-y-4">
      <div>
        <Label>Amount (min ₹{MIN_WALLET_TOPUP})</Label>
        <Input
          type="number"
          min={MIN_WALLET_TOPUP}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>
      {error && <Alert message={error} />}
      {success && <Alert message={success} type="success" />}
      <Button type="button" onClick={handleTopUp} disabled={loading}>
        {loading ? "Processing…" : "Add money (UPI / Card)"}
      </Button>
      <p className="text-xs text-muted">
        Online payments via Razorpay. Use test mode keys while developing.
      </p>
    </div>
  );
}
