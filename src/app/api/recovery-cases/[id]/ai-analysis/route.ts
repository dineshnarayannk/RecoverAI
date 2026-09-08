import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { AIRecoveryService } from "@/services/ai-recovery.service";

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

    const aiDecision = await AIRecoveryService.analyzeRecoveryCaseWithAI(
      session.userId,
      id
    );

    return NextResponse.json(
      {
        success: true,
        aiDecision,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ Error executing AI recovery analysis:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "AI recovery analysis could not be completed.",
      },
      { status: 400 }
    );
  }
}
