import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/auth";
import { RecoveryCaseService } from "@/services/recovery-case.service";
import { RecoveryListClient } from "@/components/recovery/recovery-list-client";
import { createRecoveryCasesForFailedPayments } from "@/lib/recovery-engine/recovery-case-engine";
import { Sparkles } from "lucide-react";

export default async function RecoveryPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Ensure all failed/unpaid payments have recovery cases created automatically
  await createRecoveryCasesForFailedPayments(user.id);

  // Retrieve initial recovery cases and aggregate stats server-side
  const data = await RecoveryCaseService.getRecoveryCases(user.id, {
    page: 1,
    limit: 10,
  });

  return (
    <div className="space-y-6">
      {/* Header Title */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Recovery Opportunity Management
          </h1>
          <p className="text-xs text-slate-400">
            Monitor at-risk revenue, prioritize recovery cases, and track resolution workflows
          </p>
        </div>
      </div>

      {/* Recovery List Client Wrapper */}
      <RecoveryListClient
        initialCases={data.cases}
        initialStats={data.stats}
        initialTotalCount={data.totalCount}
        initialPage={data.page}
        initialTotalPages={data.totalPages}
      />
    </div>
  );
}
