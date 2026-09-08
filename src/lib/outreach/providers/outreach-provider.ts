import { OutreachChannel } from "@/lib/recovery-engine/outreach-engine";

export interface OutreachPayload {
  channel: OutreachChannel;
  recipient: string; // e.g. email address or phone number
  subject?: string;
  message: string;
  metadata?: Record<string, any>;
}

export interface OutreachSendResult {
  success: boolean;
  provider: string; // "mock"
  messageId: string; // "mock_msg_12345"
  channel: OutreachChannel;
  recipient: string;
  timestamp: string;
  simulated: boolean; // true for mock provider
  error?: string;
}

export interface OutreachProvider {
  send(payload: OutreachPayload): Promise<OutreachSendResult>;
}
