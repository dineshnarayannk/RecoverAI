import prisma from "@/lib/db/prisma";
import { PaymentStatus } from "@prisma/client";
import {
  PaymentDetailsData,
  PaymentItem,
  PaymentListResponse,
  PaymentStatusType,
} from "@/types/payment";

export class PaymentService {
  /**
   * Get paginated payment list for authenticated user with status filtering & search.
   */
  static async getPayments(
    userId: string,
    status?: string,
    search?: string,
    page: number = 1,
    limit: number = 10
  ): Promise<PaymentListResponse> {
    const pageNum = Math.max(1, page);
    const limitNum = Math.min(100, Math.max(1, limit));
    const skip = (pageNum - 1) * limitNum;

    const whereClause: any = {
      customer: {
        userId,
      },
    };

    if (status && status !== "ALL") {
      if (Object.values(PaymentStatus).includes(status as PaymentStatus)) {
        whereClause.status = status as PaymentStatus;
      }
    }

    if (search && search.trim().length > 0) {
      const q = search.trim();
      whereClause.OR = [
        { externalPaymentId: { contains: q } },
        { customer: { name: { contains: q } } },
        { customer: { email: { contains: q } } },
      ];
    }

    const [totalCount, rawPayments] = await Promise.all([
      prisma.payment.count({ where: whereClause }),
      prisma.payment.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        skip,
        take: limitNum,
        include: {
          customer: true,
          recoveryCase: true,
        },
      }),
    ]);

    const payments: PaymentItem[] = rawPayments.map((p) => ({
      id: p.id,
      customerId: p.customerId,
      customerName: p.customer.name,
      customerEmail: p.customer.email,
      amount: Number(p.amount),
      currency: p.currency,
      status: p.status as PaymentStatusType,
      externalPaymentId: p.externalPaymentId,
      paymentMethod: p.paymentMethod,
      failureReason: p.failureReason,
      createdAt: p.createdAt.toISOString(),
      hasRecoveryCase: !!p.recoveryCase,
      recoveryScore: p.recoveryCase ? p.recoveryCase.recoveryScore : null,
      recoveryLevel: p.recoveryCase ? p.recoveryCase.recoveryLevel : null,
      recoveryStatus: p.recoveryCase ? p.recoveryCase.status : null,
    }));

    return {
      payments,
      totalCount,
      page: pageNum,
      totalPages: Math.ceil(totalCount / limitNum) || 1,
    };
  }

  /**
   * Get detailed payment record with customer & recovery case information.
   * Scoped strictly to authenticated user's ID via `customer.userId`.
   */
  static async getPaymentById(
    userId: string,
    paymentId: string
  ): Promise<PaymentDetailsData | null> {
    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        customer: {
          userId,
        },
      },
      include: {
        customer: true,
        recoveryCase: true,
      },
    });

    if (!payment) {
      return null;
    }

    return {
      id: payment.id,
      customerId: payment.customerId,
      customerName: payment.customer.name,
      customerEmail: payment.customer.email,
      customerPhone: payment.customer.phone,
      amount: Number(payment.amount),
      currency: payment.currency,
      status: payment.status as PaymentStatusType,
      externalPaymentId: payment.externalPaymentId,
      paymentMethod: payment.paymentMethod,
      failureReason: payment.failureReason,
      createdAt: payment.createdAt.toISOString(),
      updatedAt: payment.updatedAt.toISOString(),
      recoveryCase: payment.recoveryCase
        ? {
            id: payment.recoveryCase.id,
            recoveryScore: payment.recoveryCase.recoveryScore,
            recoveryLevel: payment.recoveryCase.recoveryLevel as any,
            status: payment.recoveryCase.status as any,
            recommendedAction: payment.recoveryCase.recommendedAction as any,
            createdAt: payment.recoveryCase.createdAt.toISOString(),
          }
        : null,
    };
  }
}

export default PaymentService;
