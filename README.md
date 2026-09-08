# RecoverAI — Autonomous Revenue Recovery Platform

> **Don’t just track lost revenue. Let AI recover it.**

RecoverAI is an AI-powered, autonomous revenue recovery platform built for SaaS businesses, digital services, and e-commerce merchants. When customer payments fail due to card declines, insufficient funds, or gateway errors, RecoverAI evaluates transaction history, computes explainable risk scores (0–100), invokes Google Gemini AI for decision strategy, passes recommendations through deterministic business safety rules, generates Razorpay Test Mode Payment Links, dispatches personalized customer outreach, and handles automatic webhook recovery confirmation with real-time revenue analytics.

---

## 🔁 End-to-End Autonomous Workflow

```text
FAILED PAYMENT
      ↓
RECOVERY CASE
      ↓
RECOVERY SCORE ENGINE (0 - 100 & 8 Factors)
      ↓
GEMINI 2.5 FLASH AI DECISION AGENT
      ↓
RECOVERY AUTOMATION ENGINE & DETERMINISTIC SAFETY RULES
      ↓
┌───────────────────────┬────────────────────────┬───────────────────────┐
↓                       ↓                        ↓                       ↓
CREATE PAYMENT LINK    SEND REMINDER            HUMAN REVIEW            NO ACTION
↓                       ↓                        ↓
RAZORPAY TEST API     OUTREACH ENGINE          OPERATOR REVIEW
↓                       ↓
CHECKOUT LINK         MOCK PROVIDER DISPATCH
↓                       ↓
CUSTOMER PAYS          SENT (SIMULATED)
↓
RAZORPAY WEBHOOK (POST /api/webhooks/razorpay)
↓
HMAC-SHA256 SIGNATURE VERIFICATION & IDEMPOTENCY CHECK
↓
PAYMENT = SUCCESS  |  RECOVERY CASE = RECOVERED  |  RECOVERY ACTION = COMPLETED
↓
REAL-TIME REVENUE RECOVERY ANALYTICS DASHBOARD
```

---

## 🛠️ Technology Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **UI & Styling**: [React 19](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/), [Lucide React](https://lucide.dev/)
- **AI Engine**: Google Gemini API (`gemini-2.5-flash` via `@google/genai`)
- **Payment Gateway**: Razorpay Test Mode Node.js SDK
- **Database & ORM**: [Prisma ORM](https://www.prisma.io/) with [TiDB Cloud](https://tidbcloud.com/) (MySQL-compatible)
- **Authentication & Security**: Signed JWT Sessions (`jose`), Password Hashing (`bcryptjs`), Edge-compatible Proxy (`src/proxy.ts`), Strict User Isolation (`{ customer: { userId } }`)

---

## 🔐 Environment Variables & Security

Copy `.env.example` to `.env.local` for local development:

```env
# Database Connection (TiDB Cloud MySQL-compatible)
DATABASE_URL="mysql://<user>.<prefix>:<password>@gateway01.<region>.prod.aws.tidbcloud.com:4000/<dbname>?sslaccept=strict"

# JWT Authentication Secret
AUTH_SECRET="your-32-character-random-auth-secret"

# AI Engine (Google Gemini API)
GOOGLE_GEMINI_API_KEY="your-gemini-api-key"

# Payment Gateway (Razorpay Test Mode)
RAZORPAY_KEY_ID="rzp_test_your_key_id"
RAZORPAY_KEY_SECRET="your_razorpay_key_secret"
RAZORPAY_WEBHOOK_SECRET="your_razorpay_webhook_secret"

# Application URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

> **Security Note**: All secrets (`DATABASE_URL`, `AUTH_SECRET`, `GOOGLE_GEMINI_API_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`) remain strictly server-side and are NEVER exposed to browser client bundles or API returns.

---

## 🧪 Automated Test Suite

RecoverAI includes automated test suites covering all core engines:

```bash
# 1. Razorpay Webhook & Signature Verification Test
npx tsx scratch/test-razorpay-webhook.ts

# 2. Recovery Automation Engine Safety Rules Test
npx tsx scratch/test-automation-engine.ts

# 3. Customer Outreach Engine & Privacy Safety Test
npx tsx scratch/test-outreach-engine.ts

# 4. Revenue Recovery Analytics & User Isolation Test
npx tsx scratch/test-analytics.ts

# 5. TypeScript Type Check
npx tsc --noEmit
```

---

## 🚀 Quickstart & Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Database & Seed Demo Account
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

#### Demo Login Credentials:
- **Email**: `finance@acmesaas.com`
- **Password**: `DemoPassword123!`

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production
```bash
npm run build
npm run start
```

---

## ⚡ Webhook Configuration for Local Testing

To test Razorpay webhook integration locally:
1. Start local tunnel (e.g. `ngrok http 3000` or `npx localtunnel --port 3000`).
2. Set Webhook URL in Razorpay Dashboard (Test Mode) to: `https://YOUR_TUNNEL_URL/api/webhooks/razorpay`.
3. Set Webhook Secret in Razorpay and update `RAZORPAY_WEBHOOK_SECRET` in `.env.local`.
4. Subscribe to events: `payment.captured` and `payment_link.paid`.
