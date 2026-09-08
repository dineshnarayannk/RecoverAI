import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { CustomerService } from "@/services/customer.service";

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

    const customer = await CustomerService.getCustomerById(
      session.userId,
      id
    );

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found or access denied." },
        { status: 404 }
      );
    }

    return NextResponse.json(customer, { status: 200 });
  } catch (error) {
    console.error("❌ Error fetching customer details:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while retrieving customer." },
      { status: 500 }
    );
  }
}
