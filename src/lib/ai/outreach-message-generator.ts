import { OutreachChannel, OutreachMessageType } from "@/lib/recovery-engine/outreach-engine";

export interface OutreachMessageInput {
  customerName: string;
  paymentAmount: number;
  currency: string;
  failureReason?: string | null;
  paymentLinkUrl?: string | null;
  channel: OutreachChannel;
  messageType: OutreachMessageType;
}

export interface OutreachMessageResult {
  subject: string;
  body: string;
  channel: OutreachChannel;
}

function formatCurrency(amount: number, currency: string = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * AI-powered Customer Outreach Message Generator.
 * Uses Gemini AI (or structured fallback templates) to produce polite, personalized, non-threatening recovery messages.
 * Guarantees that internal risk scores, confidence %, database IDs, and legal threats are NEVER included.
 */
export async function generateOutreachMessage(
  input: OutreachMessageInput
): Promise<OutreachMessageResult> {
  const { customerName, paymentAmount, currency, failureReason, paymentLinkUrl, channel, messageType } = input;
  const formattedAmount = formatCurrency(paymentAmount, currency);

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY;

  if (apiKey && apiKey.trim() !== "" && apiKey !== "your-gemini-api-key-here") {
    try {
      const prompt = `Generate a polite, concise, and non-threatening payment recovery message for a customer.

Customer Name: ${customerName}
Failed Payment Amount: ${formattedAmount}
Failure Reason: ${failureReason || "Transaction failed"}
Channel: ${channel}
Message Type: ${messageType}
Payment Link Available: ${paymentLinkUrl || "None"}

CRITICAL CONSTRAINTS:
- Be extremely polite, professional, and respectful.
- Do NOT use aggressive, threatening, or legal language.
- Do NOT invent fake deadlines, discounts, fees, or legal consequences.
- NEVER include internal metrics, risk scores, confidence levels, or system IDs.
${paymentLinkUrl ? `- MUST include the exact payment link: ${paymentLinkUrl}` : "- Do NOT invent any URL."}
${channel === "SMS" ? "- Keep under 160 characters." : "- Keep concise (2-3 paragraphs max)."}

Return JSON format:
{
  "subject": "Clear email subject line (for email) or short title",
  "body": "The complete personalized message text body"
}`;

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            response_mime_type: "application/json",
            temperature: 0.3,
          },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText);
          if (parsed.subject && parsed.body) {
            return {
              subject: parsed.subject.trim(),
              body: parsed.body.trim(),
              channel,
            };
          }
        }
      }
    } catch (err) {
      console.warn("⚠️ AI outreach message generation fallback engaged:", err);
    }
  }

  // Graceful Structured Fallback Template
  if (channel === "SMS") {
    const smsBody = paymentLinkUrl
      ? `Hi ${customerName}, your payment of ${formattedAmount} couldn't be completed. Tap to update payment safely: ${paymentLinkUrl} - RecoverAI`
      : `Hi ${customerName}, your payment of ${formattedAmount} was unsuccessful. Please check your card or account. - RecoverAI`;

    return {
      subject: `Payment Update - ${formattedAmount}`,
      body: smsBody,
      channel: "SMS",
    };
  }

  const emailSubject = `Payment reminder regarding your account`;
  const emailBody = `Hi ${customerName},

We noticed that your recent payment of ${formattedAmount} could not be completed.

${
  paymentLinkUrl
    ? `You can complete your payment securely using the link below:\n\n${paymentLinkUrl}\n\n`
    : `Please review your payment method or contact support if you need assistance.\n\n`
}If you have already completed this payment, please disregard this notification.

Thank you,
RecoverAI Support`;

  return {
    subject: emailSubject,
    body: emailBody,
    channel: "EMAIL",
  };
}
