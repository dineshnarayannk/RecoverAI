export type PaymentStatusType = "SUCCESS" | "FAILED" | "PENDING" | "REFUNDED";

export interface PaymentItem {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string | null;
  amount: number;
  currency: string;
  status: PaymentStatusType;
  externalPaymentId: string | null;
  paymentMethod: string | null;
  failureReason: string | null;
  createdAt: string;
  hasRecoveryCase: boolean;
  recoveryScore?: number | null;
  recoveryLevel?: string | null;
  recoveryStatus?: string | null;
}

export interface PaymentRecoveryCaseSummary {
  id: string;
  recoveryScore: number;
  recoveryLevel: "HIGH" | "MEDIUM" | "LOW";
  status: "OPEN" | "IN_PROGRESS" | "RECOVERED" | "FAILED" | "ESCALATED";
  recommendedAction: string;
  createdAt: string;
}

export interface PaymentDetailsData {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  amount: number;
  currency: string;
  status: PaymentStatusType;
  externalPaymentId: string | null;
  paymentMethod: string | null;
  failureReason: string | null;
  createdAt: string;
  updatedAt: string;
  recoveryCase: PaymentRecoveryCaseSummary | null;
}

export interface PaymentListResponse {
  payments: PaymentItem[];
  totalCount: number;
  page: number;
  totalPages: number;
}
