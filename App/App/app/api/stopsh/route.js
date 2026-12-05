import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { amount, phone } = await request.json();

    if (![100, 200, 300].includes(Number(amount))) {
      return NextResponse.json(
        { message: "Invalid subscription amount." },
        { status: 400 }
      );
    }

    const formattedPhone = String(phone).replace(/\D/g, "")
      .replace(/^0/, "254");

    if (!/^2547\d{8}$/.test(formattedPhone)) {
      return NextResponse.json(
        { message: "Enter a valid Kenyan M-Pesa number." },
        { status: 400 }
      );
    }

    const {
      DARAJA_CONSUMER_KEY,
      DARAJA_CONSUMER_SECRET,
      DARAJA_SHORTCODE,
      DARAJA_PASSKEY,
      DARAJA_CALLBACK_URL
    } = process.env;

    if (
      !DARAJA_CONSUMER_KEY ||
      !DARAJA_CONSUMER_SECRET ||
      !DARAJA_SHORTCODE ||
      !DARAJA_PASSKEY ||
      !DARAJA_CALLBACK_URL
    ) {
      throw new Error("Payment configuration is incomplete.");
    }

    const auth = Buffer.from(
      `${DARAJA_CONSUMER_KEY}:${DARAJA_CONSUMER_SECRET}`
    ).toString("base64");

    const tokenResponse = await fetch(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      {
        headers: { Authorization: `Basic ${auth}` },
        cache: "no-store"
      }
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      throw new Error("Daraja authentication failed.");
    }

    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Nairobi",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date());

    const timestamp = Object.fromEntries(
      parts.map(p => [p.type, p.value])
    );

    const time =
      timestamp.year + timestamp.month + timestamp.day +
      timestamp.hour + timestamp.minute + timestamp.second;

    const password = Buffer.from(
      DARAJA_SHORTCODE + DARAJA_PASSKEY + time
    ).toString("base64");

    const stkResponse = await fetch(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          BusinessShortCode: DARAJA_SHORTCODE,
          Password: password,
          Timestamp: time,
          TransactionType: "CustomerPayBillOnline",
          Amount: Number(amount),
          PartyA: formattedPhone,
          PartyB: DARAJA_SHORTCODE,
          PhoneNumber: formattedPhone,
          CallBackURL: DARAJA_CALLBACK_URL,
          AccountReference: "SUGARCONNECT",
          TransactionDesc: "Subscription"
        })
      }
    );

    const result = await stkResponse.json();

    if (!stkResponse.ok || result.ResponseCode !== "0") {
      return NextResponse.json(
        { message: result.errorMessage || "STK Push failed." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "Payment prompt sent. Check your phone and enter your M-Pesa PIN."
    });

  } catch (error) {
    console.error("STK Push error:", error.message);

    return NextResponse.json(
      { message: "Unable to process payment. Please try again." },
      { status: 500 }
    );
  }
}
