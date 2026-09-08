import {
  OutreachProvider,
  OutreachPayload,
  OutreachSendResult,
} from "./outreach-provider";

/**
 * Mock Outreach Delivery Provider.
 * Simulates email/SMS delivery without triggering external third-party communication APIs.
 * Clearly tags all outputs with simulated = true and provider = "mock".
 */
export class MockOutreachProvider implements OutreachProvider {
  async send(payload: OutreachPayload): Promise<OutreachSendResult> {
    const randomId = Math.random().toString(36).substring(2, 9);
    const messageId = `mock_msg_${Date.now()}_${randomId}`;

    console.log(
      `✉️ [SIMULATED PROVIDER DISPATCH] Channel: ${payload.channel}, Recipient: ${payload.recipient}, ID: ${messageId}`
    );

    return {
      success: true,
      provider: "mock",
      messageId,
      channel: payload.channel,
      recipient: payload.recipient,
      timestamp: new Date().toISOString(),
      simulated: true,
    };
  }
}

export default MockOutreachProvider;
