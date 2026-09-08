import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { OutreachService } from "@/services/outreach.service";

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

    const preview = await OutreachService.getOutreachPreview(session.userId, id);

    return NextResponse.json(
      {
        success: true,
        preview,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ Error retrieving Outreach preview:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to generate customer outreach preview.",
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

    let body: any = {};
    try {
      body = await request.json();
    } catch (_) {
      // Empty or non-JSON body ok
    }

    const result = await OutreachService.sendOutreachMessage(
      session.userId,
      id,
      body.customMessage
    );

    return NextResponse.json(
      {
        success: true,
        outreach: {
          channel: result.preview?.recommendedChannel || "EMAIL",
          status: "SENT",
          simulated: true,
          messageId: result.dispatchResult?.messageId || "mock_msg_simulated",
          alreadySent: result.alreadySent,
          actionId: result.actionId,
        },
        preview: result.preview,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ Error sending customer outreach:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to send customer outreach message.",
      },
      { status: 400 }
    );
  }
}
