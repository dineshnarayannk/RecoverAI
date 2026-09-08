import { evaluateOutreachRules, OutreachDecisionInput } from "../src/lib/recovery-engine/outreach-engine";
import { generateOutreachMessage } from "../src/lib/ai/outreach-message-generator";
import { MockOutreachProvider } from "../src/lib/outreach/providers/mock-outreach-provider";
import { PaymentStatus, RecoveryCaseStatus, RecoveryLevel, RecommendedAction } from "@prisma/client";

async function runOutreachTestSuite() {
  console.log("==================================================");
  console.log("🧪 STARTING RECOVERY OUTREACH ENGINE TEST SUITE");
  console.log("==================================================\n");

  const baseInput: OutreachDecisionInput = {
    caseId: "case_test_1",
    customer: {
      name: "Rahul Sharma",
      email: "rahul@example.com",
      phone: "+919876543210",
    },
    paymentStatus: PaymentStatus.FAILED,
    caseStatus: RecoveryCaseStatus.OPEN,
    recoveryScore: 85,
    recoveryLevel: RecoveryLevel.HIGH,
    aiRecommendation: RecommendedAction.CREATE_PAYMENT_LINK,
    aiConfidence: 0.94,
    hasActivePaymentLink: true,
  };

  // TEST 1: High Score + Email Outreach
  console.log("--- TEST 1: High Score Email Outreach ---");
  const res1 = evaluateOutreachRules(baseInput);
  console.log(`Appropriate: ${res1.isAppropriate}, Channel: ${res1.recommendedChannel}, Type: ${res1.messageType}, Recipient: ${res1.recipient}`);
  if (!res1.isAppropriate || res1.recommendedChannel !== "EMAIL" || res1.messageType !== "PAYMENT_LINK" || res1.recipient !== "rahul@example.com") {
    throw new Error("Test 1 Failed!");
  }
  console.log("✓ Test 1 PASSED!");

  // TEST 2: Medium Score Reminder
  console.log("\n--- TEST 2: Medium Score Reminder ---");
  const res2 = evaluateOutreachRules({
    ...baseInput,
    recoveryScore: 55,
    recoveryLevel: RecoveryLevel.MEDIUM,
    aiRecommendation: RecommendedAction.SEND_REMINDER,
    hasActivePaymentLink: false,
  });
  console.log(`Channel: ${res2.recommendedChannel}, MessageType: ${res2.messageType}, Human Approval: ${res2.requiresHumanApproval}`);
  if (res2.recommendedChannel !== "EMAIL" || res2.messageType !== "PAYMENT_REMINDER") {
    throw new Error("Test 2 Failed!");
  }
  console.log("✓ Test 2 PASSED!");

  // TEST 3: Low AI Confidence -> Human Review
  console.log("\n--- TEST 3: Low AI Confidence (<60%) -> Human Review ---");
  const res3 = evaluateOutreachRules({
    ...baseInput,
    aiConfidence: 0.45,
  });
  console.log(`Channel: ${res3.recommendedChannel}, Approval: ${res3.requiresHumanApproval}`);
  if (res3.recommendedChannel !== "HUMAN_REVIEW" || res3.requiresHumanApproval !== true) {
    throw new Error("Test 3 Failed!");
  }
  console.log("✓ Test 3 PASSED!");

  // TEST 4: Payment SUCCESS -> Blocked
  console.log("\n--- TEST 4: Payment SUCCESS -> Blocked ---");
  const res4 = evaluateOutreachRules({
    ...baseInput,
    paymentStatus: PaymentStatus.SUCCESS,
  });
  console.log(`Appropriate: ${res4.isAppropriate}`);
  if (res4.isAppropriate !== false) {
    throw new Error("Test 4 Failed!");
  }
  console.log("✓ Test 4 PASSED!");

  // TEST 5: Payment REFUNDED -> Blocked
  console.log("\n--- TEST 5: Payment REFUNDED -> Blocked ---");
  const res5 = evaluateOutreachRules({
    ...baseInput,
    paymentStatus: PaymentStatus.REFUNDED,
  });
  console.log(`Appropriate: ${res5.isAppropriate}`);
  if (res5.isAppropriate !== false) {
    throw new Error("Test 5 Failed!");
  }
  console.log("✓ Test 5 PASSED!");

  // TEST 6: Customer Without Email (Phone Only -> SMS)
  console.log("\n--- TEST 6: Customer Without Email (Phone Only) ---");
  const res6 = evaluateOutreachRules({
    ...baseInput,
    customer: {
      name: "Ananya Roy",
      email: null,
      phone: "+919123456789",
    },
  });
  console.log(`Channel: ${res6.recommendedChannel}, Recipient: ${res6.recipient}`);
  if (res6.recommendedChannel !== "SMS" || res6.recipient !== "+919123456789") {
    throw new Error("Test 6 Failed!");
  }
  console.log("✓ Test 6 PASSED!");

  // TEST 7: Customer Without Email and Without Phone -> Human Review
  console.log("\n--- TEST 7: Customer Without Contact Info ---");
  const res7 = evaluateOutreachRules({
    ...baseInput,
    customer: {
      name: "No Contact User",
      email: null,
      phone: null,
    },
  });
  console.log(`Channel: ${res7.recommendedChannel}, Approval: ${res7.requiresHumanApproval}`);
  if (res7.recommendedChannel !== "HUMAN_REVIEW" || res7.requiresHumanApproval !== true) {
    throw new Error("Test 7 Failed!");
  }
  console.log("✓ Test 7 PASSED!");

  // TEST 8: AI Message Generator (Format & Safety Check)
  console.log("\n--- TEST 8: AI Message Generation Format & Safety ---");
  const msgResult = await generateOutreachMessage({
    customerName: "Rahul Sharma",
    paymentAmount: 5000,
    currency: "INR",
    failureReason: "Card declined",
    paymentLinkUrl: "https://rzp.io/i/test_link_123",
    channel: "EMAIL",
    messageType: "PAYMENT_LINK",
  });
  console.log(`Subject: ${msgResult.subject}`);
  console.log(`Body Snippet:\n${msgResult.body}`);

  if (!msgResult.body.includes("https://rzp.io/i/test_link_123")) {
    throw new Error("Message body missing payment link!");
  }
  if (msgResult.body.includes("85") || msgResult.body.includes("HIGH Priority") || msgResult.body.includes("94%")) {
    throw new Error("Message body leaked internal metrics!");
  }
  console.log("✓ Test 8 PASSED (No internal metrics leaked, payment link included)!");

  // TEST 9: Mock Provider Dispatch
  console.log("\n--- TEST 9: Mock Provider Dispatch ---");
  const provider = new MockOutreachProvider();
  const dispatchRes = await provider.send({
    channel: "EMAIL",
    recipient: "rahul@example.com",
    subject: msgResult.subject,
    message: msgResult.body,
  });
  console.log(`Success: ${dispatchRes.success}, Provider: ${dispatchRes.provider}, MessageId: ${dispatchRes.messageId}, Simulated: ${dispatchRes.simulated}`);

  if (!dispatchRes.success || dispatchRes.provider !== "mock" || !dispatchRes.simulated || !dispatchRes.messageId.startsWith("mock_msg_")) {
    throw new Error("Mock provider dispatch failed!");
  }
  console.log("✓ Test 9 PASSED!");

  console.log("\n==================================================");
  console.log("🎉 ALL OUTREACH ENGINE UNIT TESTS PASSED!");
  console.log("==================================================\n");
}

runOutreachTestSuite().catch((err) => {
  console.error("❌ Outreach test suite failed:", err);
  process.exit(1);
});
