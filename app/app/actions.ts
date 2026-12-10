"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireCreative, checkPassword, hashPassword } from "@/lib/auth";
import { db } from "@/lib/db";
import { pj, sj } from "@/lib/json";
import { kindOf, PRODUCTS, RESERVED_HANDLES, TAX, THEMES, type SectionKey } from "@/lib/catalog";

type Res = { ok: true; msg?: string } | { ok: false; msg: string };

const MAX_IMG = 900_000; // ~900KB data URL; images are shrunk in the browser before upload

/* ---------------- Today: booking requests ---------------- */

export async function setEnquiryStatus(id: string, status: "NEW" | "REPLIED" | "BOOKED" | "DECLINED"): Promise<Res> {
  const { profile } = await requireCreative();
  const r = await db.enquiry.updateMany({ where: { id, profileId: profile.id }, data: { status } });
  if (!r.count) return { ok: false, msg: "Request not found" };
  revalidatePath("/app", "layout");
  return { ok: true };
}

/* ---------------- Opportunities ---------------- */

async function upsertOppState(profileId: string, opportunityId: string, data: { saved?: boolean; hidden?: boolean; appliedAt?: Date; application?: string }) {
  const opp = await db.opportunity.findFirst({ where: { id: opportunityId, status: "PUBLISHED" } });
  if (!opp) return false;
  await db.opportunityState.upsert({
    where: { profileId_opportunityId: { profileId, opportunityId } },
    create: { profileId, opportunityId, ...data },
    update: data,
  });
  return true;
}

export async function toggleSaveOpp(id: string): Promise<Res> {
  const { profile } = await requireCreative();
  const cur = await db.opportunityState.findUnique({ where: { profileId_opportunityId: { profileId: profile.id, opportunityId: id } } });
  if (!(await upsertOppState(profile.id, id, { saved: !cur?.saved }))) return { ok: false, msg: "This opportunity has closed" };
  revalidatePath("/app/opportunities");
  return { ok: true, msg: cur?.saved ? "Removed from saved" : "Saved" };
}

export async function hideOpp(id: string, hidden = true): Promise<Res> {
  const { profile } = await requireCreative();
  if (!(await upsertOppState(profile.id, id, { hidden }))) return { ok: false, msg: "This opportunity has closed" };
  revalidatePath("/app", "layout");
  return { ok: true, msg: hidden ? "Hidden. Noa will show you fewer like this." : "Restored" };
}

export async function applyOpp(id: string, application: string): Promise<Res> {
  const { profile } = await requireCreative();
  const text = application.trim().slice(0, 5000);
  if (text.length < 20) return { ok: false, msg: "Write a little more before sending" };
  if (!(await upsertOppState(profile.id, id, { appliedAt: new Date(), application: text }))) return { ok: false, msg: "This opportunity has closed" };
  revalidatePath("/app", "layout");
  return { ok: true, msg: "Application sent. Noa will follow up before it closes." };
}

export async function setOppAlerts(on: boolean): Promise<Res> {
  const { profile } = await requireCreative();
  await db.profile.update({ where: { id: profile.id }, data: { oppAlerts: on } });
  revalidatePath("/app/opportunities");
  return { ok: true, msg: on ? "WhatsApp alerts on for 85%+ matches" : "WhatsApp alerts off" };
}

/* ---------------- Website ---------------- */

async function mySite() {
  const { profile, site } = await requireCreative();
  if (site) return { profile, site };
  const created = await db.site.create({ data: { profileId: profile.id } });
  return { profile, site: created };
}

const done = (msg?: string): Res => {
  revalidatePath("/app/website");
  return { ok: true, msg };
};

export async function saveSiteText(headline: string, story: string): Promise<Res> {
  const { site } = await mySite();
  await db.site.update({ where: { id: site.id }, data: { headline: headline.trim().slice(0, 90), story: story.trim().slice(0, 4000) } });
  return done("Saved. Your site is updated.");
}

export async function setTheme(theme: string): Promise<Res> {
  if (!THEMES[theme]) return { ok: false, msg: "Unknown theme" };
  const { site } = await mySite();
  await db.site.update({ where: { id: site.id }, data: { theme } });
  return done();
}

export async function toggleSection(key: SectionKey, on: boolean): Promise<Res> {
  const { site } = await mySite();
  const s = pj<Record<string, boolean>>(site.sections, {});
  s[key] = on;
  await db.site.update({ where: { id: site.id }, data: { sections: sj(s) } });
  return done();
}

export async function setPublished(on: boolean): Promise<Res> {
  const { site } = await mySite();
  await db.site.update({ where: { id: site.id }, data: { published: on } });
  return done(on ? "Your site is live" : "Your site is hidden from the public");
}

export async function setHighlights(list: [string, string][]): Promise<Res> {
  const { site } = await mySite();
  const clean = list
    .filter((h) => h[1]?.trim())
    .slice(0, 12)
    .map((h) => [String(h[0] ?? "").slice(0, 12), String(h[1]).slice(0, 140)]);
  await db.site.update({ where: { id: site.id }, data: { highlights: sj(clean) } });
  return done();
}

export async function setTestimonials(list: [string, string][]): Promise<Res> {
  const { site } = await mySite();
  const clean = list
    .filter((q) => q[0]?.trim())
    .slice(0, 8)
    .map((q) => [String(q[0]).slice(0, 280), String(q[1] ?? "").slice(0, 80)]);
  await db.site.update({ where: { id: site.id }, data: { testimonials: sj(clean) } });
  return done();
}

export async function addGalleryPhotos(dataUrls: string[]): Promise<Res> {
  const { site } = await mySite();
  const g = pj<{ src: string; cap?: string }[]>(site.gallery, []);
  for (const u of dataUrls) {
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(u) || u.length > MAX_IMG) return { ok: false, msg: "That photo is too large or not an image" };
    g.push({ src: u });
  }
  if (g.length > 16) return { ok: false, msg: "You can keep up to 16 photos" };
  await db.site.update({ where: { id: site.id }, data: { gallery: sj(g) } });
  return done(dataUrls.length > 1 ? "Photos added" : "Photo added");
}

export async function editGallery(op: "cover" | "del" | "cap", i: number, cap?: string): Promise<Res> {
  const { site } = await mySite();
  const g = pj<{ src: string; cap?: string }[]>(site.gallery, []);
  if (i < 0 || i >= g.length) return { ok: false, msg: "Photo not found" };
  if (op === "del") g.splice(i, 1);
  else if (op === "cover") g.unshift(...g.splice(i, 1));
  else g[i].cap = (cap ?? "").slice(0, 60);
  await db.site.update({ where: { id: site.id }, data: { gallery: sj(g) } });
  return done(op === "cover" ? "New cover photo set" : op === "del" ? "Photo removed" : undefined);
}

/* ---------------- Merch ---------------- */

const productSchema = z.object({
  id: z.string().optional(),
  type: z.enum(["tee", "hoodie", "cap"]),
  name: z.string().trim().min(1).max(60),
  text: z.string().max(80),
  font: z.enum(["display", "script", "mono"]),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  ink: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  logo: z.string().max(MAX_IMG).nullable().optional(),
  price: z.number().int().min(1000).max(5_000_000),
  live: z.boolean(),
});

export async function saveProduct(input: z.infer<typeof productSchema>): Promise<Res> {
  const { profile } = await requireCreative();
  const p = productSchema.safeParse(input);
  if (!p.success) return { ok: false, msg: "Check the product details: " + p.error.issues[0].path.join(".") };
  const d = p.data;
  if (d.logo && !/^data:image\/(jpeg|png|webp);base64,/.test(d.logo)) return { ok: false, msg: "Logo must be an image" };
  if (d.live && d.price <= PRODUCTS[d.type].base) return { ok: false, msg: "Price must be above the base cost before you publish" };
  const data = { type: d.type, name: d.name, text: d.text, font: d.font, color: d.color, ink: d.ink, logo: d.logo ?? null, price: d.price, live: d.live };
  if (d.id) {
    const r = await db.product.updateMany({ where: { id: d.id, profileId: profile.id }, data });
    if (!r.count) return { ok: false, msg: "Product not found" };
  } else {
    await db.product.create({ data: { ...data, profileId: profile.id } });
  }
  revalidatePath("/app/merch");
  revalidatePath("/" + profile.handle);
  return { ok: true, msg: d.live ? "Published. It's live in the shop on your website." : "Draft saved" };
}

export async function setProductLive(id: string, live: boolean): Promise<Res> {
  const { profile } = await requireCreative();
  const prod = await db.product.findFirst({ where: { id, profileId: profile.id } });
  if (!prod) return { ok: false, msg: "Product not found" };
  if (live && prod.price <= PRODUCTS[prod.type as keyof typeof PRODUCTS].base) return { ok: false, msg: "Raise the price above the base cost first" };
  await db.product.update({ where: { id }, data: { live } });
  revalidatePath("/app/merch");
  revalidatePath("/" + profile.handle);
  return { ok: true, msg: live ? "Live in your shop" : "Unpublished" };
}

export async function deleteProduct(id: string): Promise<Res> {
  const { profile } = await requireCreative();
  const orders = await db.order.count({ where: { productId: id, profileId: profile.id } });
  if (orders) {
    await db.product.updateMany({ where: { id, profileId: profile.id }, data: { live: false } });
    revalidatePath("/app/merch");
    return { ok: true, msg: "This product has orders, so it was unpublished instead of deleted" };
  }
  await db.product.deleteMany({ where: { id, profileId: profile.id } });
  revalidatePath("/app/merch");
  return { ok: true, msg: "Product deleted" };
}

/* ---------------- Settings ---------------- */

const profileSchema = z.object({
  name: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(60),
  city: z.string().trim().min(2).max(40),
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/, "Use 3-30 letters, numbers or dashes"),
  category: z.string(),
  sub: z.string(),
  tags: z.string().max(400),
  momo: z.string().trim().max(40),
  whatsapp: z.string().trim().max(20),
});

export async function saveProfile(_: unknown, fd: FormData): Promise<Res> {
  const { profile } = await requireCreative();
  const p = profileSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, msg: p.error.issues[0].message + " (" + p.error.issues[0].path.join(".") + ")" };
  const d = p.data;
  if (!TAX[d.category]?.subs[d.sub]) return { ok: false, msg: "Pick your talent" };
  if (d.handle !== profile.handle) {
    if (RESERVED_HANDLES.has(d.handle)) return { ok: false, msg: "That web address is reserved" };
    if (await db.profile.findUnique({ where: { handle: d.handle } })) return { ok: false, msg: "That web address is taken" };
  }
  await db.profile.update({
    where: { id: profile.id },
    data: { ...d, firstName: d.name.split(/\s+/)[0], kind: kindOf(d.category), tags: d.tags.toLowerCase() },
  });
  revalidatePath("/app", "layout");
  return { ok: true, msg: "Profile saved" };
}

export async function savePhoto(dataUrl: string | null): Promise<Res> {
  const { profile } = await requireCreative();
  if (dataUrl && (!/^data:image\/(jpeg|png|webp);base64,/.test(dataUrl) || dataUrl.length > MAX_IMG)) return { ok: false, msg: "That photo is too large" };
  await db.profile.update({ where: { id: profile.id }, data: { photo: dataUrl } });
  revalidatePath("/app", "layout");
  return { ok: true, msg: dataUrl ? "Photo updated" : "Photo removed" };
}

export async function savePackages(list: { name: string; price: number }[]): Promise<Res> {
  const { profile } = await requireCreative();
  const clean = list
    .filter((x) => x.name.trim() && x.price > 0)
    .slice(0, 10)
    .map((x) => ({ name: x.name.trim().slice(0, 60), price: Math.round(x.price) }));
  await db.profile.update({ where: { id: profile.id }, data: { packages: sj(clean) } });
  revalidatePath("/app", "layout");
  return { ok: true, msg: "Packages saved" };
}

export async function saveSocials(list: [string, number][]): Promise<Res> {
  const { profile } = await requireCreative();
  const o: Record<string, number> = {};
  list.filter(([k]) => k.trim()).slice(0, 8).forEach(([k, v]) => (o[k.trim().slice(0, 20)] = Math.max(0, Math.round(Number(v) || 0))));
  await db.profile.update({ where: { id: profile.id }, data: { socials: sj(o) } });
  revalidatePath("/app", "layout");
  return { ok: true, msg: "Socials saved" };
}

export async function changePassword(_: unknown, fd: FormData): Promise<Res> {
  const { user } = await requireCreative();
  const cur = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (next.length < 8) return { ok: false, msg: "New password needs at least 8 characters" };
  if (!(await checkPassword(cur, user.passwordHash))) return { ok: false, msg: "Current password is wrong" };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  return { ok: true, msg: "Password changed" };
}
