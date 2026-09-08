import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { RecoveryCaseService } from "@/services/recovery-case.service";
import { RecoveryCaseStatus } from "@prisma/client";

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

    const recoveryCase = await RecoveryCaseService.getRecoveryCaseById(
      session.userId,
      id
    );

    if (!recoveryCase) {
      return NextResponse.json(
        { error: "Recovery case not found or access denied." },
        { status: 404 }
      );
    }

    return NextResponse.json(recoveryCase, { status: 200 });
  } catch (error) {
    console.error("❌ Error fetching recovery case details:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while retrieving case." },
      { status: 500 }
    );
  }
}

export async function PATCH(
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
    const body = await request.json();
    const { status } = body;

    if (
      !status ||
      !Object.values(RecoveryCaseStatus).includes(status as RecoveryCaseStatus)
    ) {
      return NextResponse.json(
        { error: "Invalid status value provided." },
        { status: 400 }
      );
    }

    const updated = await RecoveryCaseService.updateRecoveryCaseStatus(
      session.userId,
      id,
      status as RecoveryCaseStatus
    );

    return NextResponse.json(updated, { status: 200 });
  } catch (error: any) {
    console.error("❌ Error updating recovery case status:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update recovery case status." },
      { status: 400 }
    );
  }
}
