import type { Product, Profile, Site } from "@prisma/client";
import type { SiteData } from "@/components/SiteView";
import { DEFAULT_SECTIONS, type Kind } from "./catalog";
import { pj } from "./json";

export function siteDataFor(p: Profile, s: Site | null, products: Product[]): SiteData {
  return {
    handle: p.handle,
    name: p.name,
    firstName: p.firstName,
    title: p.title,
    city: p.city,
    kind: p.kind as Kind,
    photo: p.photo,
    socials: pj(p.socials, {}),
    packages: pj(p.packages, []),
    theme: s?.theme ?? "stage",
    headline: s?.headline ?? "",
    story: s?.story ?? "",
    sections: { ...DEFAULT_SECTIONS, ...pj(s?.sections, {}) },
    highlights: pj(s?.highlights, []),
    gallery: pj(s?.gallery, []),
    testimonials: pj(s?.testimonials, []),
    products: products
      .filter((x) => x.live)
      .map((x) => ({ id: x.id, type: x.type, name: x.name, text: x.text, font: x.font, color: x.color, ink: x.ink, logo: x.logo, price: x.price })),
  };
}

export const siteUrl = (handle: string) => (process.env.NEXT_PUBLIC_SITE_URL ?? "") + "/" + handle;
