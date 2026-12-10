import { db } from "./db";

/** Live ads for a placement and audience. Counts an impression for each ad returned. */
export async function adsFor(placement: string, kind: string, take = 2) {
  const audience = kind === "ATHLETE" ? "Athletes" : "Performers";
  const ads = await db.ad.findMany({
    where: { status: "Live", placement, audience: { in: ["All", audience] } },
    orderBy: [{ image: "desc" }, { createdAt: "desc" }],
    take,
  });
  if (ads.length) await db.ad.updateMany({ where: { id: { in: ads.map((a) => a.id) } }, data: { impressions: { increment: 1 } } });
  return ads;
}
