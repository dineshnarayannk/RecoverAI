import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/auth";
import { RecoveryCaseService } from "@/services/recovery-case.service";
import { RecoveryCaseDetails } from "@/components/recovery/recovery-case-details";

export default async function RecoveryCaseDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  const recoveryCase = await RecoveryCaseService.getRecoveryCaseById(user.id, id);

  if (!recoveryCase) {
    notFound();
  }

  return <RecoveryCaseDetails recoveryCase={recoveryCase} />;
}
