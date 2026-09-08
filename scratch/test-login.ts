import "dotenv/config";
import { prisma } from "../src/lib/db/prisma";
import { verifyPassword } from "../src/lib/auth/password";
import { signSessionToken, verifySessionToken } from "../src/lib/auth/session";

async function testLoginFlow() {
  console.log("Testing user lookup in DB...");
  const user = await prisma.user.findUnique({
    where: { email: "finance@acmesaas.com" },
  });

  if (!user) {
    console.error("❌ User finance@acmesaas.com not found!");
    process.exit(1);
  }

  console.log("Found user:", user.email, "ID:", user.id);

  console.log("Verifying password 'DemoPassword123!'...");
  const isValid = await verifyPassword("DemoPassword123!", user.passwordHash);
  if (!isValid) {
    console.error("❌ Password verification failed!");
    process.exit(1);
  }
  console.log("✅ Password verified successfully!");

  console.log("Signing session token...");
  const token = await signSessionToken({
    userId: user.id,
    email: user.email,
    name: user.name,
  });
  console.log("Session Token generated (length):", token.length);

  console.log("Verifying session token...");
  const payload = await verifySessionToken(token);
  if (!payload || payload.email !== user.email) {
    console.error("❌ Session verification failed!");
    process.exit(1);
  }

  console.log("✅ Session token verified successfully for user:", payload.name);
  console.log("🎉 ALL LOGIN & AUTH FLOW TESTS PASSED!");
  await prisma.$disconnect();
}

testLoginFlow().catch((e) => {
  console.error("Test error:", e);
  process.exit(1);
});
