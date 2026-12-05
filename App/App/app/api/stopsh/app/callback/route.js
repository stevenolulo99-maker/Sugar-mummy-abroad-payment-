import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const data = await request.json();

    const callback = data?.Body?.stkCallback;

    if (!callback) {
      return NextResponse.json(
        { ResultCode: 1, ResultDesc: "Invalid callback" },
        { status: 400 }
      );
    }

    console.log("M-PESA CALLBACK:", JSON.stringify(callback));

    return NextResponse.json({
      ResultCode: 0,
      ResultDesc: "Accepted"
    });

  } catch (error) {
    console.error("Callback error:", error);

    return NextResponse.json(
      { ResultCode: 1, ResultDesc: "Callback processing failed" },
      { status: 400 }
    );
  }
}
