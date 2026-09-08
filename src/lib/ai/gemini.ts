import { RecommendedAction } from "@prisma/client";

export interface AIRecoveryInput {
  customer: {
    name: string;
    email: string | null;
    phone: string | null;
    paymentHistorySummary: {
      totalPayments: number;
      successfulPayments: number;
      failedPayments: number;
    };
  };
  currentPayment: {
    amount: number;
    currency: string;
    status: string;
    failureReason: string | null;
    paymentMethod: string | null;
    createdAt: string;
  };
  recoveryScore: {
    value: number;
    level: string;
    recommendedAction: string;
    factors: Array<{ name: string; impact: number; explanation: string }>;
  };
  previousRecoveryActivity: {
    numberOfAttempts: number;
    previousOutcomes: string[];
  };
}

export interface AIRecoveryOutput {
  recommendedAction: RecommendedAction;
  recommendedTiming: string;
  confidence: number;
  reasoning: string;
  generatedMessage: string;
}

const SYSTEM_INSTRUCTION = `You are RecoverAI's Recovery Decision Agent.

Your task is to analyze failed or unpaid payment cases and recommend the most appropriate recovery action.

Use only the information provided.
Do not invent customer history or payment information.
Do not claim a payment was successful unless the provided data confirms it.
Provide a concise, explainable recommendation.
The recommendation must prioritize responsible and non-aggressive payment recovery.

Allowed recommendedAction enum values:
- "CREATE_PAYMENT_LINK"
- "SEND_REMINDER"
- "HUMAN_REVIEW"
- "RETRY_PAYMENT"

Allowed recommendedTiming values:
- "IMMEDIATELY"
- "WITHIN_24_HOURS"
- "IN_2_DAYS"
- "MANUAL_REVIEW"

You MUST return ONLY valid JSON matching this exact JSON schema:
{
  "recommendedAction": "CREATE_PAYMENT_LINK" | "SEND_REMINDER" | "HUMAN_REVIEW" | "RETRY_PAYMENT",
  "recommendedTiming": "IMMEDIATELY" | "WITHIN_24_HOURS" | "IN_2_DAYS" | "MANUAL_REVIEW",
  "confidence": number between 0.0 and 1.0,
  "reasoning": "Clear 2-3 sentence explanation summarizing why this decision was chosen based on customer payment history and risk score.",
  "generatedMessage": "Polite, professional customer outreach message template encouraging payment completion without threatening language or fake URLs."
}`;

/**
 * Server-side Gemini API Integration Helper.
 * Never exposes process.env.GEMINI_API_KEY to the client.
 */
export async function generateAIRecoveryDecision(
  input: AIRecoveryInput
): Promise<AIRecoveryOutput | null> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === "" || apiKey === "your-gemini-api-key-here") {
    console.warn("⚠️ GEMINI_API_KEY is not configured in process.env. Falling back gracefully.");
    return null;
  }

  const prompt = `Analyze this payment recovery opportunity and generate a structured recovery decision:

${JSON.stringify(input, null, 2)}`;

  try {
    // Call Gemini API via Google Gen AI REST Endpoint
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          response_mime_type: "application/json",
          temperature: 0.2,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`❌ Gemini API Error (${response.status}):`, errText);
      return null;
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      console.error("❌ Gemini API returned an empty text response.");
      return null;
    }

    const parsed = JSON.parse(rawText);

    // Validate structured response
    const validActions: RecommendedAction[] = [
      RecommendedAction.CREATE_PAYMENT_LINK,
      RecommendedAction.SEND_REMINDER,
      RecommendedAction.HUMAN_REVIEW,
      RecommendedAction.RETRY_PAYMENT,
    ];

    const action = validActions.includes(parsed.recommendedAction)
      ? (parsed.recommendedAction as RecommendedAction)
      : RecommendedAction.SEND_REMINDER;

    const confidenceRaw = typeof parsed.confidence === "number" ? parsed.confidence : 0.85;
    const confidence = Math.max(0.0, Math.min(1.0, confidenceRaw));

    const timing = typeof parsed.recommendedTiming === "string" && parsed.recommendedTiming.trim()
      ? parsed.recommendedTiming.trim()
      : "WITHIN_24_HOURS";

    const reasoning = typeof parsed.reasoning === "string" && parsed.reasoning.trim()
      ? parsed.reasoning.trim()
      : "Automated analysis based on historical customer transactions.";

    const generatedMessage = typeof parsed.generatedMessage === "string" && parsed.generatedMessage.trim()
      ? parsed.generatedMessage.trim()
      : "Hi, we noticed an issue completing your recent subscription payment. Please click the link to update your details.";

    return {
      recommendedAction: action,
      recommendedTiming: timing,
      confidence: Math.round(confidence * 100) / 100,
      reasoning,
      generatedMessage,
    };
  } catch (error) {
    console.error("❌ Error executing Gemini AI Recovery Decision:", error);
    return null;
  }
}
