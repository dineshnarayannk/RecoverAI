import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { DashboardService } from "@/services/dashboard.service";

export async function GET() {
  try {
    const session = await getSession();

    if (!session || !session.userId) {
      return NextResponse.json(
        { error: "Unauthorized access. Please log in." },
        { status: 401 }
      );
    }

    const data = await DashboardService.getDashboardData(session.userId);

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("❌ Error retrieving dashboard metrics:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while retrieving metrics." },
      { status: 500 }
    );
  }
}
