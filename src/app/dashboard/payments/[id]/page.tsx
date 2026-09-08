import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/auth";
import { PaymentService } from "@/services/payment.service";
import { PaymentDetails } from "@/components/payments/payment-details";

export default async function PaymentDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  const payment = await PaymentService.getPaymentById(user.id, id);

  if (!payment) {
    notFound();
  }

  return <PaymentDetails payment={payment} />;
}
