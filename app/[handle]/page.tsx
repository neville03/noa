import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { SiteView } from "@/components/SiteView";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { siteDataFor } from "@/lib/site";
import { BookingForm, BuyButton } from "./client";

const load = cache(async (handle: string) => {
  const profile = await db.profile.findUnique({
    where: { handle: handle.toLowerCase() },
    include: { site: true, user: true, products: { where: { live: true }, orderBy: { createdAt: "asc" } } },
  });
  if (!profile || profile.user.status !== "ACTIVE") return null;
  return profile;
});

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const p = await load((await params).handle);
  if (!p) return { title: "Not found" };
  return { title: { absolute: p.name + " · " + p.title }, description: p.site?.headline || p.title + " in " + p.city };
}

export default async function PublicSite({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const p = await load(handle);
  if (!p) notFound();
  const s = await getSession();
  const isOwner = s?.uid === p.userId;
  if (p.site?.published === false && !isOwner) notFound();
  if (!isOwner && p.site) await db.site.update({ where: { id: p.site.id }, data: { views: { increment: 1 } } });

  const d = siteDataFor(p, p.site, p.products);
  const byId = new Map(d.products.map((x) => [x.id, x]));
  return (
    <>
      {isOwner && (
        <div className="pubbar">
          <span>{p.site?.published === false ? "Your site is hidden. Only you can see this." : "This is your live site."}</span>
          <Link href="/app/website">Edit in Noa →</Link>
        </div>
      )}
      <SiteView d={d} live bookingForm={<BookingForm handle={p.handle} ath={p.kind === "ATHLETE"} />} buy={(id) => <BuyButton p={byId.get(id)!} />} />
    </>
  );
}
