import "dotenv/config";
import { prisma } from "../src/lib/db/prisma";

async function testFullAuthCycle() {
  const testEmail = `testuser_${Date.now()}@example.com`;
  const testPassword = "TestPassword123!";
  const testName = "Test Business User";

  console.log("--------------------------------------------------");
  console.log("1. TESTING SIGNUP (CREATING NEW USER IN DB)...");
  console.log("--------------------------------------------------");
  console.log(`Sending signup request for email: ${testEmail}`);

  const signupRes = await fetch("http://localhost:3000/api/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: testName, email: testEmail, password: testPassword }),
  });

  const signupData = await signupRes.json();
  console.log(`Signup Status: ${signupRes.status}`);
  console.log("Signup Response:", signupData);

  if (signupRes.status !== 201) {
    console.error("❌ Signup failed!");
    process.exit(1);
  }

  console.log("\n-> VERIFYING DIRECTLY IN DATABASE VIA PRISMA...");
  const dbUser = await prisma.user.findUnique({
    where: { email: testEmail },
  });

  if (dbUser && dbUser.email === testEmail) {
    console.log(`✅ CONFIRMED: User was saved in TiDB database with ID: ${dbUser.id}`);
    console.log(`   Hashed Password stored in DB: ${dbUser.passwordHash.substring(0, 20)}...`);
  } else {
    console.error("❌ User was NOT found in database!");
    process.exit(1);
  }

  console.log("\n--------------------------------------------------");
  console.log("2. TESTING LOGIN WITH WRONG PASSWORD...");
  console.log("--------------------------------------------------");
  const wrongLoginRes = await fetch("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: "WrongPassword!" }),
  });

  console.log(`Wrong Password Login Status: ${wrongLoginRes.status} (Expected 401)`);
  const wrongData = await wrongLoginRes.json();
  console.log("Wrong Password Response:", wrongData);

  console.log("\n--------------------------------------------------");
  console.log("3. TESTING LOGIN WITH CORRECT CREDENTIALS (VERIFYING IN DB)...");
  console.log("--------------------------------------------------");
  const correctLoginRes = await fetch("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: testPassword }),
  });

  console.log(`Correct Login Status: ${correctLoginRes.status} (Expected 200)`);
  const correctData = await correctLoginRes.json();
  console.log("Correct Login Response:", correctData);

  if (correctLoginRes.status === 200) {
    console.log("✅ CONFIRMED: Login successfully verified credentials against database!");
  } else {
    console.error("❌ Login failed!");
    process.exit(1);
  }

  // Clean up test user from DB
  await prisma.user.delete({ where: { email: testEmail } });
  console.log("\nCleaned up test user from DB.");
  await prisma.$disconnect();
  console.log("\n🎉 ALL TESTS PASSED SUCCESSFULLY!");
}

testFullAuthCycle().catch((e) => {
  console.error("Test failed:", e);
  process.exit(1);
});
