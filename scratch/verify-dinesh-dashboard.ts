import "dotenv/config";
import { DashboardService } from "../src/services/dashboard.service";
import { prisma } from "../src/lib/db/prisma";

async function verify() {
  const user = await prisma.user.findUnique({
    where: { email: "dineshnk167@gmail.com" },
  });

  if (!user) {
    console.error("User not found!");
    process.exit(1);
  }

  const data = await DashboardService.getDashboardData(user.id);
  console.log("--------------------------------------------------");
  console.log(`VERIFYING DASHBOARD DATA FOR USER: ${user.name} (${user.email})`);
  console.log("--------------------------------------------------");
  console.log("Metrics:", JSON.stringify(data.metrics, null, 2));
  console.log("Total Cases Count:", data.recoveryCases.length);
  console.log("Recovery Cases Sample:", data.recoveryCases.map(c => ({
    customer: c.customerName,
    amount: c.amount,
    level: c.recoveryLevel,
    score: c.recoveryScore
  })));
  console.log("--------------------------------------------------");
  await prisma.$disconnect();
}

verify();
