import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { readSession, signSession, SESSION_COOKIE, SESSION_DAYS, type SessionData } from "./session";

export const hashPassword = (pw: string) => bcrypt.hash(pw, 10);
export const checkPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export async function startSession(data: SessionData) {
  const token = await signSession(data);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function getSession() {
  return readSession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** The signed-in creative with their profile. Redirects if not signed in or not a creative. */
export async function requireCreative() {
  const s = await getSession();
  if (!s) redirect("/login");
  if (s.role === "ADMIN") redirect("/admin");
  const user = await db.user.findUnique({ where: { id: s.uid }, include: { profile: { include: { site: true } } } });
  if (!user || !user.profile) redirect("/login");
  if (user.status === "SUSPENDED") redirect("/login?suspended=1");
  return { user, profile: user.profile, site: user.profile.site };
}

export async function requireAdmin() {
  const s = await getSession();
  if (!s) redirect("/login");
  if (s.role !== "ADMIN") redirect("/app/today");
  const user = await db.user.findUnique({ where: { id: s.uid } });
  if (!user || user.role !== "ADMIN" || user.status !== "ACTIVE") redirect("/login");
  return user;
}
