"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkPassword, hashPassword, startSession } from "@/lib/auth";
import { DEFAULT_SECTIONS, kindOf, pkgFor, RESERVED_HANDLES, TAX } from "@/lib/catalog";
import { sj } from "@/lib/json";

type Res = { ok: false; msg: string } | null;

export async function login(_: Res, fd: FormData): Promise<Res> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const pw = String(fd.get("password") ?? "");
  const next = String(fd.get("next") ?? "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await checkPassword(pw, user.passwordHash))) return { ok: false, msg: "That email and password don't match" };
  if (user.status === "SUSPENDED") return { ok: false, msg: "This account is paused. Contact the Noa team." };
  await db.user.update({ where: { id: user.id }, data: { lastSeenAt: new Date() } });
  await startSession({ uid: user.id, role: user.role === "ADMIN" ? "ADMIN" : "CREATIVE" });
  const home = user.role === "ADMIN" ? "/admin" : "/app/today";
  const safeNext = next.startsWith(user.role === "ADMIN" ? "/admin" : "/app") ? next : home;
  redirect(safeNext);
}

const joinSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password needs at least 8 characters"),
  category: z.string(),
  sub: z.string(),
  title: z.string().trim().max(60).optional(),
  city: z.string().trim().min(2, "Which city are you in?").max(40),
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/, "Web address: 3-30 letters, numbers or dashes"),
  tags: z.string().max(400).optional(),
  whatsapp: z.string().trim().max(20).optional(),
});

export async function join(_: Res, fd: FormData): Promise<Res> {
  const p = joinSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, msg: p.error.issues[0].message };
  const d = p.data;
  const cat = TAX[d.category];
  if (!cat?.subs[d.sub]) return { ok: false, msg: "Pick your talent" };
  if (RESERVED_HANDLES.has(d.handle)) return { ok: false, msg: "That web address is reserved, try another" };
  if (await db.user.findUnique({ where: { email: d.email } })) return { ok: false, msg: "An account with that email already exists. Sign in instead." };
  if (await db.profile.findUnique({ where: { handle: d.handle } })) return { ok: false, msg: "That web address is taken, try another" };

  const kind = kindOf(d.category);
  const first = d.name.split(/\s+/)[0];
  const title = d.title || cat.subs[d.sub];
  const user = await db.user.create({
    data: {
      email: d.email,
      passwordHash: await hashPassword(d.password),
      role: "CREATIVE",
      lastSeenAt: new Date(),
      profile: {
        create: {
          handle: d.handle,
          name: d.name,
          firstName: first,
          title,
          city: d.city,
          kind,
          category: d.category,
          sub: d.sub,
          tags: (d.tags ?? "").toLowerCase(),
          whatsapp: d.whatsapp ?? "",
          packages: sj(pkgFor(d.sub, kind).map(([name, price]) => ({ name, price }))),
          site: {
            create: {
              theme: kind === "ATHLETE" ? "court" : "stage",
              headline: title + " based in " + d.city + ".",
              sections: sj(DEFAULT_SECTIONS),
            },
          },
        },
      },
    },
  });
  await startSession({ uid: user.id, role: "CREATIVE" });
  redirect("/app/today?welcome=1");
}
