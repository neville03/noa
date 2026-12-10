import { NextResponse } from "next/server";
import { db } from "@/lib/db";

/** Ad click-through: counts the click, then sends the talent to the advertiser. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ad = await db.ad.findUnique({ where: { id } });
  if (!ad) return NextResponse.redirect(new URL("/app/today", req.url));
  await db.ad.update({ where: { id }, data: { clicks: { increment: 1 } } });
  const dest = /^https?:\/\//.test(ad.url) ? ad.url : "/app/today?ad=" + ad.id;
  return NextResponse.redirect(new URL(dest, req.url));
}
