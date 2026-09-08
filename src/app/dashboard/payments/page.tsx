import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/auth";
import { PaymentService } from "@/services/payment.service";
import { PaymentListClient } from "@/components/payments/payment-list-client";
import { CreditCard } from "lucide-react";

export default async function PaymentsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const data = await PaymentService.getPayments(
    user.id,
    undefined,
    undefined,
    1,
    10
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Payment Management
            </h1>
            <p className="text-xs text-slate-400">
              Audit payment transactions, filter failed payments, and inspect failure reasons
            </p>
          </div>
        </div>
      </div>

      {/* Payment List Client Table */}
      <PaymentListClient
        initialPayments={data.payments}
        initialTotalCount={data.totalCount}
        initialPage={data.page}
        initialTotalPages={data.totalPages}
      />
    </div>
  );
}
