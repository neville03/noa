// Picks the Prisma provider from DATABASE_URL so one schema serves both
// local SQLite ("file:...") and hosted Postgres ("postgres://..." / "postgresql://...").
import { readFileSync, writeFileSync, existsSync } from "node:fs";

if (!process.env.DATABASE_URL && existsSync(".env")) {
  const m = readFileSync(".env", "utf8").match(/^DATABASE_URL\s*=\s*"?([^"\n]+)"?/m);
  if (m) process.env.DATABASE_URL = m[1];
}
const url = process.env.DATABASE_URL ?? "";
const provider = /^postgres(ql)?:\/\//.test(url) ? "postgresql" : "sqlite";
const path = "prisma/schema.prisma";
const src = readFileSync(path, "utf8");
const out = src.replace(/(datasource db \{\s*provider\s*=\s*)"[^"]+"/, `$1"${provider}"`);
if (out !== src) writeFileSync(path, out);
console.log(`[select-db] using ${provider}`);
