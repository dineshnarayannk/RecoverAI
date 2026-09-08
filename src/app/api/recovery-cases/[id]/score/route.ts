import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { RecoveryScoringService } from "@/services/recovery-scoring.service";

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

    const breakdown = await RecoveryScoringService.scoreRecoveryCase(
      session.userId,
      id
    );

    return NextResponse.json(
      {
        success: true,
        score: breakdown,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ Error calculating recovery score:", error);
    return NextResponse.json(
      { error: error.message || "Failed to calculate recovery score." },
      { status: 400 }
    );
  }
}
