"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { AD_AUDIENCES, AD_PLACEMENTS, AD_RATES, AD_STATUSES, OPP_TYPES } from "@/lib/catalog";

type Res = { ok: boolean; msg?: string };

/* ---------------- talent ---------------- */

export async function setUserStatus(userId: string, status: "ACTIVE" | "SUSPENDED"): Promise<Res> {
  const me = await requireAdmin();
  if (me.id === userId) return { ok: false, msg: "You can't pause your own account" };
  await db.user.update({ where: { id: userId }, data: { status } });
  revalidatePath("/admin", "layout");
  return { ok: true, msg: status === "ACTIVE" ? "Account active again" : "Account paused. Their site is offline." };
}

/* ---------------- opportunities ---------------- */

const oppSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(4, "Add a title").max(140),
  org: z.string().trim().min(2, "Who's offering it?").max(100),
  type: z.string().refine((t) => OPP_TYPES.includes(t), "Pick a type"),
  tags: z.string().trim().min(2, "Add at least one tag so Noa can match it").max(400),
  location: z.string().trim().min(2).max(60),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a closing date"),
  pay: z.string().trim().min(1, "What does it pay?").max(60),
  source: z.string().trim().max(60).optional(),
  url: z.string().trim().max(400).optional(),
  details: z.string().trim().max(1500).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  sponsored: z.string().optional(),
});

export async function saveOpportunity(_: unknown, fd: FormData): Promise<Res> {
  await requireAdmin();
  const p = oppSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, msg: p.error.issues[0].message };
  const { id, deadline, sponsored, tags, url, ...rest } = p.data;
  if (url && !/^https?:\/\//.test(url)) return { ok: false, msg: "Source link must start with http:// or https://" };
  const data = {
    ...rest,
    url: url ?? "",
    source: rest.source ?? "",
    details: rest.details ?? "",
    tags: tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .join(","),
    deadline: new Date(deadline + "T23:59:00"),
    sponsored: sponsored === "on",
  };
  if (id) await db.opportunity.update({ where: { id }, data });
  else await db.opportunity.create({ data });
  revalidatePath("/admin/opportunities");
  revalidatePath("/app", "layout");
  return { ok: true, msg: id ? "Opportunity updated" : data.status === "PUBLISHED" ? "Published. Matching talent will see it now." : "Saved as draft" };
}

export async function setOppStatus(id: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED"): Promise<Res> {
  await requireAdmin();
  await db.opportunity.update({ where: { id }, data: { status } });
  revalidatePath("/admin/opportunities");
  revalidatePath("/app", "layout");
  return { ok: true, msg: status === "PUBLISHED" ? "Published" : status === "ARCHIVED" ? "Archived" : "Moved to drafts" };
}

export async function deleteOpportunity(id: string): Promise<Res> {
  await requireAdmin();
  await db.opportunity.delete({ where: { id } });
  revalidatePath("/admin/opportunities");
  return { ok: true, msg: "Deleted" };
}

/* ---------------- merch orders (print partner fulfilment) ---------------- */

export async function setOrderStatus(id: string, status: number): Promise<Res> {
  await requireAdmin();
  if (![-1, 0, 1, 2, 3].includes(status)) return { ok: false, msg: "Unknown status" };
  await db.order.update({ where: { id }, data: { status } });
  revalidatePath("/admin/orders");
  revalidatePath("/app", "layout");
  return { ok: true, msg: "Order updated" };
}

/* ---------------- advertising ---------------- */

const adSchema = z.object({
  id: z.string().optional(),
  advertiser: z.string().trim().min(2).max(80),
  title: z.string().trim().min(3).max(70),
  sub: z.string().trim().max(100).optional(),
  placement: z.string().refine((x) => AD_PLACEMENTS.includes(x)),
  audience: z.string().refine((x) => AD_AUDIENCES.includes(x)),
  status: z.string().refine((x) => AD_STATUSES.includes(x)),
  cta: z.string().trim().min(2).max(24),
  url: z.string().trim().max(400).optional(),
  image: z.string().trim().max(900_000).optional(),
  rate: z.coerce.number().int().min(0).optional(),
});

export async function saveAd(_: unknown, fd: FormData): Promise<Res> {
  await requireAdmin();
  const p = adSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, msg: "Check " + p.error.issues[0].path.join(".") };
  const { id, image, url, rate, ...rest } = p.data;
  if (url && !/^https?:\/\//.test(url)) return { ok: false, msg: "Link must start with http:// or https://" };
  if (image && !/^(\/|https:\/\/|data:image\/)/.test(image)) return { ok: false, msg: "Image must be an upload or an https link" };
  const data = { ...rest, sub: rest.sub ?? "", url: url ?? "", image: image || null, rate: rate || AD_RATES[rest.placement] || 0 };
  if (id) await db.ad.update({ where: { id }, data });
  else await db.ad.create({ data });
  revalidatePath("/admin/ads");
  return { ok: true, msg: id ? "Campaign updated" : "Campaign created" };
}

export async function setAdStatus(id: string, status: string): Promise<Res> {
  await requireAdmin();
  if (!AD_STATUSES.includes(status)) return { ok: false, msg: "Unknown status" };
  await db.ad.update({ where: { id }, data: { status } });
  revalidatePath("/admin/ads");
  return { ok: true, msg: status === "Live" ? "Approved and live" : "Campaign " + status.toLowerCase() };
}

export async function deleteAd(id: string): Promise<Res> {
  await requireAdmin();
  await db.ad.delete({ where: { id } });
  revalidatePath("/admin/ads");
  return { ok: true, msg: "Campaign deleted" };
}

/* ---------------- staff ---------------- */

export async function addStaff(_: unknown, fd: FormData): Promise<Res> {
  await requireAdmin();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const pw = String(fd.get("password") ?? "");
  if (!z.string().email().safeParse(email).success) return { ok: false, msg: "Enter a valid email" };
  if (pw.length < 10) return { ok: false, msg: "Staff passwords need at least 10 characters" };
  if (await db.user.findUnique({ where: { email } })) return { ok: false, msg: "That email already has an account" };
  await db.user.create({ data: { email, passwordHash: await hashPassword(pw), role: "ADMIN" } });
  revalidatePath("/admin/staff");
  return { ok: true, msg: "Staff account created" };
}
