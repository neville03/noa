"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { PRODUCTS, shareOf, type ProductType } from "@/lib/catalog";

type Res = { ok: boolean; msg: string };

const enquirySchema = z.object({
  fromName: z.string().trim().min(2, "Add your name").max(80),
  contact: z.string().trim().min(7, "Add a phone number so they can reply").max(40),
  what: z.string().trim().min(3, "Say what you need").max(160),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  budget: z.coerce.number().int().min(0).max(1e10).optional(),
  message: z.string().max(1000).optional(),
  website: z.string().max(0).optional(), // honeypot
});

export async function submitEnquiry(handle: string, _: unknown, fd: FormData): Promise<Res> {
  const p = enquirySchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, msg: p.error.issues[0].message };
  const profile = await db.profile.findUnique({ where: { handle }, include: { user: true, site: true } });
  if (!profile || profile.user.status !== "ACTIVE" || profile.site?.published === false) return { ok: false, msg: "This page isn't taking requests right now" };
  const d = p.data;
  await db.enquiry.create({
    data: {
      profileId: profile.id,
      fromName: d.fromName,
      contact: d.contact,
      what: d.what,
      eventDate: d.eventDate || null,
      budget: d.budget || null,
      message: d.message ?? "",
    },
  });
  return { ok: true, msg: "Request sent. " + profile.firstName + " will get back to you soon." };
}

const orderSchema = z.object({
  buyerName: z.string().trim().min(2, "Add your name").max(80),
  buyerPhone: z.string().trim().min(7, "Add your mobile money number").max(30),
  address: z.string().trim().min(3, "Where should we deliver?").max(200),
  size: z.string().max(12),
  qty: z.coerce.number().int().min(1).max(10),
});

export async function placeOrder(productId: string, _: unknown, fd: FormData): Promise<Res> {
  const p = orderSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, msg: p.error.issues[0].message };
  const prod = await db.product.findUnique({ where: { id: productId }, include: { profile: { include: { user: true } } } });
  if (!prod || !prod.live || prod.profile.user.status !== "ACTIVE") return { ok: false, msg: "This item is no longer available" };
  const sizes = PRODUCTS[prod.type as ProductType]?.sizes ?? [];
  if (!sizes.includes(p.data.size)) return { ok: false, msg: "Pick a size" };
  const d = p.data;
  await db.order.create({
    data: {
      productId: prod.id,
      profileId: prod.profileId,
      buyerName: d.buyerName,
      buyerPhone: d.buyerPhone,
      address: d.address,
      size: d.size,
      qty: d.qty,
      amount: prod.price * d.qty,
      share: shareOf(prod.type, prod.price) * d.qty,
    },
  });
  return { ok: true, msg: "Order placed. The Noa team will confirm payment and delivery on " + d.buyerPhone + "." };
}
