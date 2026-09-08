import "dotenv/config";
import { defineConfig } from "@prisma/config";

let url = process.env.DATABASE_URL || "";
if (url.startsWith("mariadb://")) {
  // Prisma CLI & Studio require mysql:// protocol scheme for MySQL datasource
  url = url.replace("mariadb://", "mysql://");
}
if (url.includes("sslaccept=strict")) {
  url = url.replace("sslaccept=strict", 'ssl={"rejectUnauthorized":true}');
} else if (!url.includes("ssl=")) {
  url += url.includes("?") ? '&ssl={"rejectUnauthorized":true}' : '?ssl={"rejectUnauthorized":true}';
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url,
  },
});
