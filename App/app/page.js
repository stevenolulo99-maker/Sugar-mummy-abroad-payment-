"use client";

import { useState } from "react";

export default function Home() {
  const [amount, setAmount] = useState(200);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function payNow() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/stkpush", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, phone })
      });

      const result = await response.json();
      setMessage(result.message || "Payment request submitted.");
    } catch {
      setMessage("Unable to initiate payment. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      maxWidth: 450,
      margin: "40px auto",
      padding: 24,
      fontFamily: "Arial",
      textAlign: "center"
    }}>
      <h1>Sugar Mummy Abroad Connect</h1>
      <p>Choose your subscription package.</p>

      {[100, 200, 300].map((price) => (
        <button
          key={price}
          onClick={() => setAmount(price)}
          style={{
            padding: 15,
            margin: 8,
            borderRadius: 8,
            border: amount === price ? "2px solid green" : "1px solid gray",
            background: "white"
          }}
        >
          KSh {price}
        </button>
      ))}

      <h3>Selected: KSh {amount}</h3>

      <input
        type="tel"
        placeholder="M-Pesa phone number"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        style={{ padding: 14, width: "90%", margin: 15 }}
      />

      <p>Subscription payment: KSh {amount}</p>
      <p>Please review the subscription terms before paying.</p>

      <button
        onClick={payNow}
        disabled={loading || !phone.trim()}
        style={{
          padding: 15,
          width: "95%",
          background: "#16833b",
          color: "white",
          border: 0,
          borderRadius: 8
        }}
      >
        {loading ? "Please wait..." : "Pay with M-Pesa"}
      </button>

      <p>{message}</p>
    </main>
  );
}
