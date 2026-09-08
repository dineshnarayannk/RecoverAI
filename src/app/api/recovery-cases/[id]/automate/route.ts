import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { RecoveryAutomationService } from "@/services/recovery-automation.service";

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

    const decision = await RecoveryAutomationService.getAutomationDecision(
      session.userId,
      id
    );

    return NextResponse.json(
      {
        success: true,
        decision,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ Error evaluating Recovery Automation decision:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to evaluate recovery automation rules.",
      },
      { status: 400 }
    );
  }
}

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

    const result = await RecoveryAutomationService.executeAutomationAction(
      session.userId,
      id
    );

    return NextResponse.json(
      {
        success: true,
        decision: result.decision,
        actionResult: result.actionResult,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ Error executing Recovery Automation action:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to execute recovery automation action.",
      },
      { status: 400 }
    );
  }
}
