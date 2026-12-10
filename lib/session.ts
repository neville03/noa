/** Session token helpers. Edge-safe (used by middleware), so no Prisma or Node APIs here. */
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "noa_session";
export const SESSION_DAYS = 30;

export type SessionData = { uid: string; role: "ADMIN" | "CREATIVE" };

function key() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("SESSION_SECRET is missing or too short. Set it in .env");
  return new TextEncoder().encode(s);
}

export async function signSession(data: SessionData) {
  return new SignJWT(data)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(SESSION_DAYS + "d")
    .sign(key());
}

export async function readSession(token: string | undefined): Promise<SessionData | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    if (typeof payload.uid !== "string" || (payload.role !== "ADMIN" && payload.role !== "CREATIVE")) return null;
    return { uid: payload.uid, role: payload.role };
  } catch {
    return null;
  }
}
