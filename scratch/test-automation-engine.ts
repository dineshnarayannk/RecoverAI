import { evaluateAutomationRules, AutomationEngineInput } from "../src/lib/recovery-engine/automation-engine";
import { PaymentStatus, RecoveryCaseStatus, RecoveryLevel, RecommendedAction, RecoveryActionType, RecoveryActionStatus } from "@prisma/client";

async function runAutomationTestSuite() {
  console.log("==================================================");
  console.log("🧪 STARTING RECOVERY AUTOMATION ENGINE TEST SUITE");
  console.log("==================================================\n");

  const baseInput: AutomationEngineInput = {
    caseId: "case_test_1",
    paymentId: "pay_test_1",
    customerId: "cust_test_1",
    paymentStatus: PaymentStatus.FAILED,
    paymentAmount: 5000,
    caseStatus: RecoveryCaseStatus.OPEN,
    recoveryScore: 85,
    recoveryLevel: RecoveryLevel.HIGH,
    latestAiDecision: {
      recommendedAction: RecommendedAction.CREATE_PAYMENT_LINK,
      confidence: 0.94,
      reasoning: "Customer has strong payment history and failed payment is recoverable.",
    },
    recoveryActions: [],
  };

  // TEST 1: HIGH Score (85) + HIGH Confidence (94%) + CREATE_PAYMENT_LINK
  console.log("--- TEST 1: HIGH Score + High AI Confidence ---");
  const res1 = evaluateAutomationRules(baseInput);
  console.log(`Action: ${res1.action}, Approval: ${res1.requiresHumanApproval}, Status: ${res1.executionStatus}`);
  console.log(`Reason: ${res1.reason}`);
  if (res1.action !== "CREATE_PAYMENT_LINK" || res1.requiresHumanApproval !== false || res1.executionStatus !== "READY") {
    throw new Error("Test 1 Failed!");
  }
  console.log("✓ Test 1 PASSED!");

  // TEST 2: HIGH Score (85) + LOW AI Confidence (45%) -> Gated to HUMAN_REVIEW
  console.log("\n--- TEST 2: HIGH Score + Low AI Confidence (<60%) ---");
  const res2 = evaluateAutomationRules({
    ...baseInput,
    latestAiDecision: {
      recommendedAction: RecommendedAction.CREATE_PAYMENT_LINK,
      confidence: 0.45, // 45%
      reasoning: "Low AI confidence scenario.",
    },
  });
  console.log(`Action: ${res2.action}, Approval: ${res2.requiresHumanApproval}, Status: ${res2.executionStatus}`);
  console.log(`Reason: ${res2.reason}`);
  if (res2.action !== "HUMAN_REVIEW" || res2.requiresHumanApproval !== true || res2.executionStatus !== "PENDING_APPROVAL") {
    throw new Error("Test 2 Failed!");
  }
  console.log("✓ Test 2 PASSED!");

  // TEST 3: MEDIUM Score (55) + SEND_REMINDER -> Auto Eligible SEND_REMINDER
  console.log("\n--- TEST 3: MEDIUM Score + SEND_REMINDER ---");
  const res3 = evaluateAutomationRules({
    ...baseInput,
    recoveryScore: 55,
    recoveryLevel: RecoveryLevel.MEDIUM,
    latestAiDecision: {
      recommendedAction: RecommendedAction.SEND_REMINDER,
      confidence: 0.88,
      reasoning: "Medium score customer, soft reminder recommended.",
    },
  });
  console.log(`Action: ${res3.action}, Approval: ${res3.requiresHumanApproval}, Status: ${res3.executionStatus}`);
  if (res3.action !== "SEND_REMINDER" || res3.requiresHumanApproval !== false) {
    throw new Error("Test 3 Failed!");
  }
  console.log("✓ Test 3 PASSED!");

  // TEST 4: MEDIUM Score (55) + CREATE_PAYMENT_LINK -> Requires Human Approval
  console.log("\n--- TEST 4: MEDIUM Score + CREATE_PAYMENT_LINK ---");
  const res4 = evaluateAutomationRules({
    ...baseInput,
    recoveryScore: 55,
    recoveryLevel: RecoveryLevel.MEDIUM,
    latestAiDecision: {
      recommendedAction: RecommendedAction.CREATE_PAYMENT_LINK,
      confidence: 0.85,
      reasoning: "Medium score, payment link suggested.",
    },
  });
  console.log(`Action: ${res4.action}, Approval: ${res4.requiresHumanApproval}, Status: ${res4.executionStatus}`);
  if (res4.action !== "CREATE_PAYMENT_LINK" || res4.requiresHumanApproval !== true || res4.executionStatus !== "PENDING_APPROVAL") {
    throw new Error("Test 4 Failed!");
  }
  console.log("✓ Test 4 PASSED!");

  // TEST 5: LOW Score (25) -> HUMAN_REVIEW or NO_ACTION
  console.log("\n--- TEST 5: LOW Score (25) ---");
  const res5 = evaluateAutomationRules({
    ...baseInput,
    recoveryScore: 25,
    recoveryLevel: RecoveryLevel.LOW,
    latestAiDecision: {
      recommendedAction: RecommendedAction.HUMAN_REVIEW,
      confidence: 0.75,
      reasoning: "Low score customer.",
    },
  });
  console.log(`Action: ${res5.action}, Approval: ${res5.requiresHumanApproval}, Status: ${res5.executionStatus}`);
  if (res5.action !== "HUMAN_REVIEW" && res5.action !== "NO_ACTION") {
    throw new Error("Test 5 Failed!");
  }
  console.log("✓ Test 5 PASSED!");

  // TEST 6: Payment Already SUCCESS -> Ineligible
  console.log("\n--- TEST 6: Payment Already SUCCESS ---");
  const res6 = evaluateAutomationRules({
    ...baseInput,
    paymentStatus: PaymentStatus.SUCCESS,
  });
  console.log(`Eligible: ${res6.isEligible}, Action: ${res6.action}, Status: ${res6.executionStatus}`);
  if (res6.isEligible !== false || res6.action !== "NO_ACTION" || res6.executionStatus !== "COMPLETED") {
    throw new Error("Test 6 Failed!");
  }
  console.log("✓ Test 6 PASSED!");

  // TEST 7: Payment REFUNDED -> Ineligible
  console.log("\n--- TEST 7: Payment REFUNDED ---");
  const res7 = evaluateAutomationRules({
    ...baseInput,
    paymentStatus: PaymentStatus.REFUNDED,
  });
  console.log(`Eligible: ${res7.isEligible}, Action: ${res7.action}`);
  if (res7.isEligible !== false || res7.action !== "NO_ACTION") {
    throw new Error("Test 7 Failed!");
  }
  console.log("✓ Test 7 PASSED!");

  // TEST 8: RecoveryCase Already RECOVERED -> Ineligible
  console.log("\n--- TEST 8: RecoveryCase Already RECOVERED ---");
  const res8 = evaluateAutomationRules({
    ...baseInput,
    caseStatus: RecoveryCaseStatus.RECOVERED,
  });
  console.log(`Eligible: ${res8.isEligible}, Action: ${res8.action}`);
  if (res8.isEligible !== false) {
    throw new Error("Test 8 Failed!");
  }
  console.log("✓ Test 8 PASSED!");

  // TEST 9: Existing Active Payment Link -> Status EXECUTED
  console.log("\n--- TEST 9: Existing Payment Link Overlay ---");
  const res9 = evaluateAutomationRules({
    ...baseInput,
    recoveryActions: [
      {
        id: "act_1",
        actionType: RecoveryActionType.PAYMENT_LINK,
        status: RecoveryActionStatus.EXECUTED,
        paymentLinkId: "plink_123",
        paymentLinkUrl: "https://rzp.io/i/test1234",
      },
    ],
  });
  console.log(`Execution Status: ${res9.executionStatus}, Link URL: ${res9.existingPaymentLinkUrl}`);
  if (res9.executionStatus !== "EXECUTED" || res9.existingPaymentLinkUrl !== "https://rzp.io/i/test1234") {
    throw new Error("Test 9 Failed!");
  }
  console.log("✓ Test 9 PASSED!");

  console.log("\n==================================================");
  console.log("🎉 ALL AUTOMATION ENGINE UNIT TESTS PASSED!");
  console.log("==================================================\n");
}

runAutomationTestSuite().catch((err) => {
  console.error("❌ Test suite failed:", err);
  process.exit(1);
});
