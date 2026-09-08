import { cache } from "react";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "./session";

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

/**
 * Get the currently authenticated user from session and database.
 * Returns null if unauthenticated or user not found.
 * Wrapped in React cache() to deduplicate DB queries per request lifecycle.
 */
export const getCurrentUser = cache(async (): Promise<SafeUser | null> => {
  const session = await getSession();
  if (!session?.userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  return user;
});

/**
 * Enforce authentication for Server Components or Route Handlers.
 * Throws an Error if unauthenticated.
 */
export async function requireAuth(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

/**
 * Helper to verify that a Customer belongs to the given authenticated User.
 */
export async function verifyCustomerOwnership(
  customerId: string,
  userId: string
): Promise<boolean> {
  const customer = await prisma.customer.findFirst({
    where: {
      id: customerId,
      userId,
    },
    select: { id: true },
  });
  return !!customer;
}

/**
 * Helper to verify that a Payment belongs to a Customer owned by the authenticated User.
 */
export async function verifyPaymentOwnership(
  paymentId: string,
  userId: string
): Promise<boolean> {
  const payment = await prisma.payment.findFirst({
    where: {
      id: paymentId,
      customer: {
        userId,
      },
    },
    select: { id: true },
  });
  return !!payment;
}
