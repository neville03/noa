import type { Opportunity, Profile } from "@prisma/client";

const splitTags = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);

export const profileTags = (p: Pick<Profile, "category" | "sub" | "tags">) => [p.category, p.sub, ...splitTags(p.tags)].map((x) => x.toLowerCase());
export const oppTags = (o: Pick<Opportunity, "tags">) => splitTags(o.tags);

/** 0 means "not for this talent". Otherwise 52..98, higher is a better fit. */
export function scoreOpp(p: Pick<Profile, "category" | "sub" | "tags" | "city">, o: Pick<Opportunity, "tags" | "location">) {
  const mine = profileTags(p);
  const theirs = oppTags(o);
  if (!theirs.includes(p.category)) return 0;
  const hits = theirs.filter((t) => mine.includes(t));
  const local = o.location.toLowerCase() === p.city.toLowerCase() || o.location === "Online" || o.location === "Uganda";
  return Math.min(98, 52 + hits.length * 11 + (local ? 6 : 0));
}

export const fitReasons = (p: Pick<Profile, "category" | "sub" | "tags">, o: Pick<Opportunity, "tags">) => {
  const mine = profileTags(p);
  return oppTags(o)
    .filter((t) => mine.includes(t))
    .slice(0, 3)
    .map((x) => x.replace(/\b\w/g, (c) => c.toUpperCase()));
};
