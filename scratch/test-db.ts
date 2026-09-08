import "dotenv/config";
import mariadb from "mariadb";

async function testConnection() {
  const url = process.env.DATABASE_URL || "";
  console.log("Connecting with URL:", url.replace(/:[^:@]+@/, ":***@"));

  const parsed = new URL(url);
  const pool = mariadb.createPool({
    host: parsed.hostname,
    port: parseInt(parsed.port || "4000"),
    user: parsed.username,
    password: parsed.password,
    database: parsed.pathname.replace("/", ""),
    ssl: {
      rejectUnauthorized: true,
    },
    connectTimeout: 10000,
  });

  try {
    const conn = await pool.getConnection();
    console.log("✅ Successfully connected to TiDB Cloud database!");
    const rows = await conn.query("SELECT 1 as test");
    console.log("Query result:", rows);
    conn.release();
    await pool.end();
  } catch (err) {
    console.error("❌ Connection failed:", err);
    await pool.end();
  }
}

testConnection();
