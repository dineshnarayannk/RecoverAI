import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/auth";
import { NavHeader } from "@/components/dashboard/NavHeader";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Dashboard Navigation Header */}
      <NavHeader user={{ name: user.name, email: user.email }} />

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
