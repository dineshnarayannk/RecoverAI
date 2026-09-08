import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { RazorpayPaymentLinkService } from "@/services/razorpay-payment-link.service";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session || !session.userId) {
      return NextResponse.json(
        { error: "Unauthorized access. Please log in." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const result = await RazorpayPaymentLinkService.createOrGetPaymentLink(
      session.userId,
      id
    );

    return NextResponse.json(
      {
        success: true,
        paymentLink: result,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ Error generating Razorpay Payment Link:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to generate Razorpay Payment Link.",
      },
      { status: 400 }
    );
  }
}
