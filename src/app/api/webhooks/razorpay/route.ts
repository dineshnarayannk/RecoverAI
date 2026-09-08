import { NextRequest, NextResponse } from "next/server";
import { RazorpayWebhookService } from "@/services/razorpay-webhook.service";

export async function POST(req: NextRequest) {
  try {
    // 1. Read RAW request body as string before any JSON parsing
    const rawBody = await req.text();

    // 2. Read Razorpay signature header
    const signature =
      req.headers.get("x-razorpay-signature") ||
      req.headers.get("X-Razorpay-Signature");

    // 3. Cryptographically verify signature using RAZORPAY_WEBHOOK_SECRET
    const isValidSignature = RazorpayWebhookService.verifySignature(rawBody, signature);

    if (!isValidSignature) {
      console.warn("⚠️ Invalid Razorpay webhook signature received.");
      return NextResponse.json(
        {
          success: false,
          error: "Invalid webhook signature",
        },
        { status: 400 }
      );
    }

    console.log("✅ Razorpay webhook signature verified successfully.");

    // 4. Parse JSON payload strictly after signature verification
    let payload: any;
    try {
      payload = JSON.parse(rawBody);
    } catch (parseErr) {
      console.error("❌ Failed to parse Razorpay webhook JSON payload:", parseErr);
      return NextResponse.json(
        {
          success: false,
          error: "Invalid JSON payload",
        },
        { status: 400 }
      );
    }

    // 5. Process webhook event idempotently & update database records
    const eventIdHeader =
      req.headers.get("x-razorpay-event-id") ||
      req.headers.get("X-Razorpay-Event-Id");

    const result = await RazorpayWebhookService.processEvent(payload, eventIdHeader);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.message,
        },
        { status: result.code || 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: result.message,
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("❌ Unexpected error in Razorpay webhook handler:", err);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error during webhook processing",
      },
      { status: 500 }
    );
  }
}
