import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { RecoveryCaseService } from "@/services/recovery-case.service";
import { createRecoveryCasesForFailedPayments } from "@/lib/recovery-engine/recovery-case-engine";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || !session.userId) {
      return NextResponse.json(
        { error: "Unauthorized access. Please log in." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || undefined;
    const recoveryLevel = searchParams.get("recoveryLevel") || undefined;
    const recommendedAction = searchParams.get("recommendedAction") || undefined;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);

    // Auto-scan to ensure all user's failed payments have recovery cases created
    await createRecoveryCasesForFailedPayments(session.userId);

    const result = await RecoveryCaseService.getRecoveryCases(session.userId, {
      status,
      recoveryLevel,
      recommendedAction,
      page,
      limit,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("❌ Error fetching recovery cases:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while retrieving recovery cases." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || !session.userId) {
      return NextResponse.json(
        { error: "Unauthorized access. Please log in." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { paymentId } = body;

    if (!paymentId || typeof paymentId !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid paymentId parameter." },
        { status: 400 }
      );
    }

    const recoveryCase = await RecoveryCaseService.createRecoveryCaseForPayment(
      session.userId,
      paymentId
    );

    return NextResponse.json(recoveryCase, { status: 201 });
  } catch (error: any) {
    console.error("❌ Error creating recovery case:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create recovery case." },
      { status: 400 }
    );
  }
}
