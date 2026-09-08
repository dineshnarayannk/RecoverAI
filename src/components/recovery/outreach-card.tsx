"use client";

import React, { useState, useEffect } from "react";
import {
  Send,
  Mail,
  MessageSquare,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  Info,
  Check,
} from "lucide-react";

interface OutreachPreviewData {
  caseId: string;
  paymentId: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  paymentAmount: number;
  currency: string;
  isAppropriate: boolean;
  recommendedChannel: "EMAIL" | "SMS" | "HUMAN_REVIEW";
  messageType: string;
  recipient: string | null;
  requiresHumanApproval: boolean;
  reason: string;
  subject: string;
  body: string;
  hasPaymentLink: boolean;
  paymentLinkUrl: string | null;
  simulated: boolean;
  alreadySent?: boolean;
}

interface OutreachCardProps {
  caseId: string;
  initialPreview?: OutreachPreviewData | null;
}

export function OutreachCard({ caseId, initialPreview }: OutreachCardProps) {
  const [preview, setPreview] = useState<OutreachPreviewData | null>(
    initialPreview || null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentResult, setSentResult] = useState<{
    messageId: string;
    channel: string;
  } | null>(null);

  useEffect(() => {
    if (!preview) {
      fetchOutreachPreview();
    }
  }, [caseId]);

  const fetchOutreachPreview = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const res = await fetch(`/api/recovery-cases/${caseId}/outreach`, {
        method: "GET",
      });
      const data = await res.json();
      if (res.ok && data.success && data.preview) {
        setPreview(data.preview);
      }
    } catch (err) {
      console.error("Error loading outreach preview:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOutreach = async () => {
    try {
      setIsSending(true);
      setErrorMsg(null);
      const res = await fetch(`/api/recovery-cases/${caseId}/outreach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customMessage: preview?.body }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Failed to send outreach message.");
        return;
      }

      if (data.outreach) {
        setSentResult({
          messageId: data.outreach.messageId,
          channel: data.outreach.channel,
        });
        setPreview((prev) => (prev ? { ...prev, alreadySent: true } : null));
      }
    } catch (err) {
      console.error("Error sending outreach:", err);
      setErrorMsg("Network error occurred while sending message.");
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading && !preview) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl animate-pulse flex items-center justify-center py-10">
        <RefreshCw className="h-5 w-5 animate-spin text-teal-400 mr-2" />
        <span className="text-xs text-slate-400 font-medium">
          Generating AI Customer Outreach Message...
        </span>
      </div>
    );
  }

  if (!preview) {
    return null;
  }

  const isSent = preview.alreadySent || Boolean(sentResult);

  return (
    <div className="rounded-2xl border border-teal-500/30 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Send className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <span>CUSTOMER OUTREACH</span>
            </h3>
            <p className="text-xs text-slate-400">
              Personalized AI recovery messaging via email & SMS provider abstraction
            </p>
          </div>
        </div>

        {/* Delivery Badge */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-teal-500/10 border border-teal-500/30 text-teal-300">
            <Info className="h-3.5 w-3.5 text-teal-400" />
            SIMULATED DELIVERY
          </span>
        </div>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Sent Success Feedback */}
      {sentResult && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            <div>
              <span className="font-bold block text-white">
                Outreach Message Dispatched (Simulated)
              </span>
              <span className="font-mono text-[11px] text-emerald-300">
                Message ID: {sentResult.messageId} &bull; Channel: {sentResult.channel}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Overview Metadata Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800 text-xs">
        <div>
          <span className="text-slate-400 block font-medium">Recommended Channel</span>
          <span className="text-sm font-bold text-white mt-0.5 flex items-center gap-1.5">
            {preview.recommendedChannel === "EMAIL" ? (
              <Mail className="h-4 w-4 text-teal-400" />
            ) : preview.recommendedChannel === "SMS" ? (
              <MessageSquare className="h-4 w-4 text-cyan-400" />
            ) : (
              <UserCheck className="h-4 w-4 text-amber-400" />
            )}
            <span>{preview.recommendedChannel}</span>
          </span>
        </div>

        <div>
          <span className="text-slate-400 block font-medium">Recipient Target</span>
          <span className="text-xs font-mono font-semibold text-slate-200 mt-0.5 block truncate">
            {preview.recipient || preview.customerName}
          </span>
        </div>

        <div>
          <span className="text-slate-400 block font-medium">Delivery Status</span>
          <span className="text-xs font-bold mt-0.5 block">
            {isSent ? (
              <span className="text-emerald-400 flex items-center gap-1">
                <Check className="h-3.5 w-3.5" /> SENT (SIMULATED)
              </span>
            ) : preview.requiresHumanApproval ? (
              <span className="text-amber-400 flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" /> HUMAN REVIEW REQUIRED
              </span>
            ) : (
              <span className="text-teal-300 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> READY TO DISPATCH
              </span>
            )}
          </span>
        </div>
      </div>

      {/* Message Preview Box */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
          <span className="font-bold text-slate-200 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-teal-400" />
            AI-Generated Outreach Preview
          </span>
          <span className="text-[11px] font-mono text-slate-500">
            {preview.hasPaymentLink ? "Includes Razorpay Link" : "Standard Outreach"}
          </span>
        </div>

        {preview.recommendedChannel === "EMAIL" && (
          <div className="text-xs">
            <span className="text-slate-400 font-medium">Subject: </span>
            <span className="font-semibold text-white">{preview.subject}</span>
          </div>
        )}

        <div className="font-sans text-xs text-slate-300 whitespace-pre-line bg-slate-900/90 p-3.5 rounded-lg border border-slate-800/80 leading-relaxed">
          {preview.body}
        </div>
      </div>

      {/* Action Controls */}
      {!isSent && preview.isAppropriate && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
          <div className="text-xs text-slate-400">
            {preview.requiresHumanApproval
              ? "Human operator review recommended before sending outreach."
              : "Ready for immediate simulated email/SMS delivery."}
          </div>

          <button
            onClick={handleSendOutreach}
            disabled={isSending}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold transition-all shadow-md shrink-0 ${
              preview.requiresHumanApproval
                ? "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20"
                : "bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 shadow-teal-500/20"
            } disabled:opacity-50`}
          >
            {isSending ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>Sending Message...</span>
              </>
            ) : preview.requiresHumanApproval ? (
              <>
                <UserCheck className="h-3.5 w-3.5" />
                <span>Approve & Send</span>
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span>Send Recovery Message</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
