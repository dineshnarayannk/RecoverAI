import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { CustomerService } from "@/services/customer.service";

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
    const search = searchParams.get("search") || undefined;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);

    const result = await CustomerService.getCustomers(
      session.userId,
      search,
      page,
      limit
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("❌ Error fetching customers:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while retrieving customers." },
      { status: 500 }
    );
  }
}
