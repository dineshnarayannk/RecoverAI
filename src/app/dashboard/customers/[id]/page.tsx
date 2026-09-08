import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/auth";
import { CustomerService } from "@/services/customer.service";
import { CustomerDetails } from "@/components/customers/customer-details";

export default async function CustomerDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  const customer = await CustomerService.getCustomerById(user.id, id);

  if (!customer) {
    notFound();
  }

  return <CustomerDetails customer={customer} />;
}
