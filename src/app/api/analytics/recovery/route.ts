import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { AnalyticsService, DateRangeOption } from "@/services/analytics.service";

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
    const rangeParam = (searchParams.get("range") || "all") as DateRangeOption;

    const validRanges: DateRangeOption[] = ["7d", "30d", "90d", "all"];
    const dateRange = validRanges.includes(rangeParam) ? rangeParam : "all";

    const analytics = await AnalyticsService.getAnalyticsData(
      session.userId,
      dateRange
    );

    return NextResponse.json(
      {
        success: true,
        analytics,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ Error fetching Recovery Analytics:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to load recovery analytics data.",
      },
      { status: 500 }
    );
  }
}
