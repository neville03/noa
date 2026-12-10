// Points Prisma at the right database before each build.
//  - Local dev: DATABASE_URL="file:./dev.db" -> SQLite.
//  - Hosted:    any Postgres URL -> Postgres. Hosting integrations name the
//    variable differently (DATABASE_URL, POSTGRES_PRISMA_URL, a custom prefix
//    like STORAGE_DATABASE_URL...), so we find it and point the schema at it.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

if (!process.env.DATABASE_URL && existsSync(".env")) {
  const m = readFileSync(".env", "utf8").match(/^DATABASE_URL\s*=\s*"?([^"\n]+)"?/m);
  if (m) process.env.DATABASE_URL = m[1];
}

const isPg = (v) => /^postgres(ql)?:\/\//.test(v ?? "");
const preferred = ["DATABASE_URL", "POSTGRES_PRISMA_URL", "POSTGRES_URL"];
const suffixes = ["_DATABASE_URL", "_POSTGRES_PRISMA_URL", "_POSTGRES_URL"];

let varName = "DATABASE_URL";
let provider = "sqlite";
const direct = preferred.find((k) => isPg(process.env[k]));
const prefixed = Object.keys(process.env)
  .filter((k) => suffixes.some((s) => k.endsWith(s)) && isPg(process.env[k]))
  .sort((a, b) => suffixes.findIndex((s) => a.endsWith(s)) - suffixes.findIndex((s) => b.endsWith(s)))[0];
if (direct || prefixed) {
  varName = direct ?? prefixed;
  provider = "postgresql";
} else if (process.env.VERCEL && !/^file:/.test(process.env.DATABASE_URL ?? "")) {
  console.error(
    "\n[select-db] No database found.\n" +
      "In Vercel open this project -> Storage -> Create Database -> Neon (or Prisma Postgres),\n" +
      "connect it to this project for all environments, then redeploy.\n",
  );
  process.exit(1);
}

if (process.env.VERCEL && (process.env.SESSION_SECRET ?? "").length < 16) {
  console.error(
    "\n[select-db] SESSION_SECRET is missing or shorter than 16 characters.\n" +
      "In Vercel open this project -> Settings -> Environment Variables, add SESSION_SECRET\n" +
      "(a long random string, e.g. from `openssl rand -base64 32`) for all environments, then redeploy.\n",
  );
  process.exit(1);
}

const path = "prisma/schema.prisma";
const src = readFileSync(path, "utf8");
const out = src.replace(
  /(datasource db \{\s*provider\s*=\s*)"[^"]+"(\s*url\s*=\s*)env\("[^"]+"\)/,
  `$1"${provider}"$2env("${varName}")`,
);
if (out !== src) writeFileSync(path, out);
console.log(`[select-db] using ${provider} via ${varName}`);
