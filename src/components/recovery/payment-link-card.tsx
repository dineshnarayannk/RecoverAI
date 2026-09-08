"use client";

import React, { useState } from "react";
import { RecoveryActionItemDetails } from "@/types/recovery";
import { RecommendedAction } from "@prisma/client";
import {
  Link as LinkIcon,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from "lucide-react";

interface PaymentLinkCardProps {
  caseId: string;
  recommendedAction: RecommendedAction;
  initialActions: RecoveryActionItemDetails[];
  paymentStatus: string;
}

export function PaymentLinkCard({
  caseId,
  recommendedAction,
  initialActions,
  paymentStatus,
}: PaymentLinkCardProps) {
  // Check if active payment link action already exists
  const existingAction = initialActions.find(
    (a) => a.actionType === "PAYMENT_LINK" && a.paymentLinkUrl
  );

  const [paymentLink, setPaymentLink] = useState<{
    id: string;
    url: string;
  } | null>(
    existingAction
      ? { id: existingAction.paymentLinkId || "plink_existing", url: existingAction.paymentLinkUrl! }
      : null
  );

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isPaymentCompleted = paymentStatus === "SUCCESS" || paymentStatus === "REFUNDED";

  const handleCreatePaymentLink = async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);

      const res = await fetch(`/api/recovery-cases/${caseId}/payment-link`, {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || "Failed to generate payment link.");
        return;
      }

      if (data.paymentLink) {
        setPaymentLink({
          id: data.paymentLink.id,
          url: data.paymentLink.url,
        });
      }
    } catch (err) {
      console.error("Error creating payment link:", err);
      setErrorMessage("Network error occurred while calling payment link API.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (paymentLink?.url) {
      navigator.clipboard.writeText(paymentLink.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <LinkIcon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>Razorpay Test Mode Payment Recovery</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Generate secure checkout payment link for instant customer recovery
            </p>
          </div>
        </div>

        {paymentLink && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Payment Link Active
          </span>
        )}
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Completed Status Warning */}
      {isPaymentCompleted ? (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-xs text-emerald-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>This transaction is marked as {paymentStatus}. Payment link dispatches paused.</span>
          </div>
        </div>
      ) : paymentLink ? (
        /* Payment Link Created View */
        <div className="rounded-xl bg-slate-950/60 p-4 border border-cyan-500/20 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-300">
              Active Checkout Payment URL
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              Link ID: {paymentLink.id}
            </span>
          </div>

          <div className="font-mono text-xs text-slate-200 bg-slate-900 p-3 rounded-lg border border-slate-800 truncate">
            {paymentLink.url}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={paymentLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-4 py-2 text-xs font-bold transition-colors shadow-md shadow-cyan-500/20"
            >
              <span>Open Payment Link</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 text-xs font-semibold transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Payment link copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* Action Button State based on AI Recommendation */
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
          <div>
            {recommendedAction === "CREATE_PAYMENT_LINK" ? (
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5" />
                AI Recommendation: Create Payment Link
              </span>
            ) : recommendedAction === "HUMAN_REVIEW" ? (
              <span className="text-xs font-semibold text-amber-400 flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" />
                AI Recommendation: Human Review Recommended
              </span>
            ) : (
              <span className="text-xs text-slate-400">
                Generate Razorpay checkout link for direct customer retry
              </span>
            )}
          </div>

          <button
            onClick={handleCreatePaymentLink}
            disabled={isLoading}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all shadow-md shrink-0 ${
              recommendedAction === "CREATE_PAYMENT_LINK"
                ? "bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-emerald-500/20"
                : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
            } disabled:opacity-50`}
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>Creating Payment Link...</span>
              </>
            ) : (
              <>
                <LinkIcon className="h-3.5 w-3.5" />
                <span>Create Razorpay Payment Link</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
