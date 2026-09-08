import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { PaymentService } from "@/services/payment.service";

export async function GET(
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

    const payment = await PaymentService.getPaymentById(session.userId, id);

    if (!payment) {
      return NextResponse.json(
        { error: "Payment not found or access denied." },
        { status: 404 }
      );
    }

    return NextResponse.json(payment, { status: 200 });
  } catch (error) {
    console.error("❌ Error fetching payment details:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while retrieving payment." },
      { status: 500 }
    );
  }
}
