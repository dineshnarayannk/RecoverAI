import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/auth";
import { CustomerService } from "@/services/customer.service";
import { CustomerListClient } from "@/components/customers/customer-list-client";
import { Users } from "lucide-react";

export default async function CustomersPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const data = await CustomerService.getCustomers(user.id, undefined, 1, 10);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Customer Management
            </h1>
            <p className="text-xs text-slate-400">
              Manage client accounts, view transaction values, and monitor payment health
            </p>
          </div>
        </div>
      </div>

      {/* Customer List Client Table */}
      <CustomerListClient
        initialCustomers={data.customers}
        initialTotalCount={data.totalCount}
        initialPage={data.page}
        initialTotalPages={data.totalPages}
      />
    </div>
  );
}
