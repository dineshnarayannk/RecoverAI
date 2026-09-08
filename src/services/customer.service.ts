import prisma from "@/lib/db/prisma";
import { PaymentStatus, RecoveryCaseStatus } from "@prisma/client";
import {
  CustomerDetailsData,
  CustomerListResponse,
  CustomerSummary,
} from "@/types/customer";

export class CustomerService {
  /**
   * Get paginated customer list for authenticated user with optional search.
   */
  static async getCustomers(
    userId: string,
    search?: string,
    page: number = 1,
    limit: number = 10
  ): Promise<CustomerListResponse> {
    const pageNum = Math.max(1, page);
    const limitNum = Math.min(100, Math.max(1, limit));
    const skip = (pageNum - 1) * limitNum;

    const whereClause: any = {
      userId,
    };

    if (search && search.trim().length > 0) {
      const q = search.trim();
      whereClause.OR = [
        { name: { contains: q } },
        { email: { contains: q } },
        { phone: { contains: q } },
      ];
    }

    const [totalCount, rawCustomers] = await Promise.all([
      prisma.customer.count({ where: whereClause }),
      prisma.customer.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        skip,
        take: limitNum,
        include: {
          payments: {
            select: {
              amount: true,
              status: true,
            },
          },
        },
      }),
    ]);

    const customers: CustomerSummary[] = rawCustomers.map((c) => {
      let totalPayments = c.payments.length;
      let successfulPayments = 0;
      let failedPayments = 0;
      let totalValue = 0;

      c.payments.forEach((p) => {
        const amt = Number(p.amount);
        totalValue += amt;
        if (p.status === PaymentStatus.SUCCESS) {
          successfulPayments++;
        } else if (p.status === PaymentStatus.FAILED) {
          failedPayments++;
        }
      });

      return {
        id: c.id,
        userId: c.userId,
        name: c.name,
        email: c.email,
        phone: c.phone,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
        totalPayments,
        successfulPayments,
        failedPayments,
        totalValue,
      };
    });

    return {
      customers,
      totalCount,
      page: pageNum,
      totalPages: Math.ceil(totalCount / limitNum) || 1,
    };
  }

  /**
   * Get detailed customer record with payment history and recovery status.
   * Scoped strictly to authenticated user's ID.
   */
  static async getCustomerById(
    userId: string,
    customerId: string
  ): Promise<CustomerDetailsData | null> {
    const customer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        userId,
      },
      include: {
        payments: {
          orderBy: { createdAt: "desc" },
          include: {
            recoveryCase: {
              select: {
                status: true,
              },
            },
          },
        },
      },
    });

    if (!customer) {
      return null;
    }

    let successfulPayments = 0;
    let failedPayments = 0;
    let totalPaidAmount = 0;
    let totalFailedAmount = 0;
    let activeRecoveryCasesCount = 0;

    const formattedPayments = customer.payments.map((p) => {
      const amt = Number(p.amount);
      if (p.status === PaymentStatus.SUCCESS) {
        successfulPayments++;
        totalPaidAmount += amt;
      } else if (p.status === PaymentStatus.FAILED) {
        failedPayments++;
        totalFailedAmount += amt;
      }

      const activeStatuses: RecoveryCaseStatus[] = [
        RecoveryCaseStatus.OPEN,
        RecoveryCaseStatus.IN_PROGRESS,
        RecoveryCaseStatus.ESCALATED,
      ];

      if (p.recoveryCase && activeStatuses.includes(p.recoveryCase.status)) {
        activeRecoveryCasesCount++;
      }

      return {
        id: p.id,
        amount: amt,
        currency: p.currency,
        status: p.status as any,
        paymentMethod: p.paymentMethod,
        failureReason: p.failureReason,
        externalPaymentId: p.externalPaymentId,
        createdAt: p.createdAt.toISOString(),
        recoveryCaseStatus: p.recoveryCase ? p.recoveryCase.status : null,
      };
    });

    return {
      id: customer.id,
      userId: customer.userId,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      createdAt: customer.createdAt.toISOString(),
      updatedAt: customer.updatedAt.toISOString(),
      totalPayments: customer.payments.length,
      successfulPayments,
      failedPayments,
      totalPaidAmount,
      totalFailedAmount,
      hasActiveRecovery: activeRecoveryCasesCount > 0,
      activeRecoveryCasesCount,
      payments: formattedPayments,
    };
  }
}

export default CustomerService;
