export interface CustomerItem {
  id: string;
  userId: string;
  name: string;
  email: string | null;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerSummary extends CustomerItem {
  totalPayments: number;
  successfulPayments: number;
  failedPayments: number;
  totalValue: number;
}

export interface CustomerPaymentHistoryItem {
  id: string;
  amount: number;
  currency: string;
  status: "SUCCESS" | "FAILED" | "PENDING" | "REFUNDED";
  paymentMethod: string | null;
  failureReason: string | null;
  externalPaymentId: string | null;
  createdAt: string;
  recoveryCaseStatus?: string | null;
}

export interface CustomerDetailsData extends CustomerItem {
  totalPayments: number;
  successfulPayments: number;
  failedPayments: number;
  totalPaidAmount: number;
  totalFailedAmount: number;
  hasActiveRecovery: boolean;
  activeRecoveryCasesCount: number;
  payments: CustomerPaymentHistoryItem[];
}

export interface CustomerListResponse {
  customers: CustomerSummary[];
  totalCount: number;
  page: number;
  totalPages: number;
}
