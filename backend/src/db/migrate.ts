import "dotenv/config";
import { readFileSync } from "fs";
import { join } from "path";
import { Pool } from "pg";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required");
  }

  const pool = new Pool({ connectionString });
  const sqlPath = join(__dirname, "../../sql/001_init.sql");
  const sql = readFileSync(sqlPath, "utf8");

  await pool.query(sql);
  await pool.end();
  console.log("Database initialized");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
