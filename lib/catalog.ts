/** Static catalogues shared by the creative app, the admin console and the public site. */

export type Kind = "PERFORMER" | "ATHLETE";

export const TAX: Record<string, { n: string; photo: string; subs: Record<string, string> }> = {
  music: {
    n: "Music",
    photo: "/photos/singer.webp",
    subs: { vocalist: "Vocalist", instrumentalist: "Instrumentalist", band: "Band or group", dj: "DJ", rapper: "Rapper", producer: "Producer" },
  },
  dance: {
    n: "Dance and screen",
    photo: "/photos/dancers.webp",
    subs: { dancer: "Dancer", vixen: "Video vixen or model", choreo: "Choreographer", actor: "Actor" },
  },
  comedy: {
    n: "Comedy and hosting",
    photo: "/photos/bassist.webp",
    subs: { standup: "Stand-up comic", skits: "Skit creator", mc: "MC or host" },
  },
  sport: {
    n: "Sport",
    photo: "/photos/hoops.webp",
    subs: {
      basketball: "Basketball",
      football: "Football",
      netball: "Netball",
      athletics: "Athletics",
      boxing: "Boxing",
      volleyball: "Volleyball",
      rugby: "Rugby",
      tennis: "Tennis",
    },
  },
};

export const kindOf = (category: string): Kind => (category === "sport" ? "ATHLETE" : "PERFORMER");

/** Quick style/genre tags offered during onboarding and in Settings, used for matching. */
export const STYLE_TAGS: Record<string, string[]> = {
  music: ["Afrobeat", "Gospel", "R&B", "Kadongo Kamu", "Dancehall", "Jazz", "Pop", "Traditional", "Hip-hop", "Amapiano", "Afro-acoustic", "Guitar", "Piano or keys", "Drums", "Saxophone"],
  dance: ["Afro", "Dancehall", "Amapiano", "Hip-hop", "Kiganda (traditional)", "Contemporary", "Music videos", "Brand shoots", "Film and TV", "Stage"],
  comedy: ["Luganda", "English", "Swahili", "Weddings", "Corporate", "Concerts", "TikTok", "YouTube"],
  sport: ["School", "University", "Club", "National team"],
};

/** Starter packages and benchmark prices per sub-category (UGX). */
export const PKG: Record<string, [string, number][]> = {
  vocalist: [["Wedding performance (3 songs)", 250000], ["Event set (1 hour)", 400000], ["Studio vocals (per song)", 150000], ["Personalised song video", 50000]],
  instrumentalist: [["Ceremony or wedding set", 300000], ["Session recording (per song)", 120000], ["Private lesson (1 hour)", 40000]],
  band: [["Live band, 2 hours", 1500000], ["Wedding band package", 2000000]],
  dj: [["Party set (4 hours)", 500000], ["Corporate event", 800000]],
  rapper: [["Guest verse", 300000], ["Live performance", 400000]],
  producer: [["Beat lease", 150000], ["Full song production", 800000]],
  dancer: [["Event dance set", 200000], ["Music video dancer", 250000], ["Group dance class", 30000]],
  vixen: [["Music video appearance", 300000], ["Brand shoot (half day)", 250000]],
  choreo: [["Music video choreography", 600000], ["Wedding dance coaching", 300000]],
  actor: [["Short film day rate", 150000], ["Ad shoot", 300000]],
  standup: [["Comedy set (20 minutes)", 300000], ["Corporate comedy", 500000]],
  skits: [["Brand skit", 400000], ["Skit collaboration", 200000]],
  mc: [["Wedding MC", 500000], ["Corporate MC", 800000]],
  _sport: [["Kids' skills clinic (per session)", 50000], ["1-on-1 training session", 40000], ["Brand or event appearance", 150000]],
};
export const pkgFor = (sub: string, kind: Kind) => PKG[sub] ?? (kind === "ATHLETE" ? PKG._sport : PKG.vocalist);

export type Theme = { n: string; bg: string; fg: string; mu: string; ac: string; card: string; line: string; acInk: string };
export const THEMES: Record<string, Theme> = {
  fresh: { n: "Fresh", bg: "#F3F6FF", fg: "#0E1650", mu: "#55608F", ac: "#FF6A2B", card: "#FFFFFF", line: "#DCE2F5", acInk: "#FFFFFF" },
  sunny: { n: "Sunny", bg: "#FFF9EA", fg: "#1B1606", mu: "#6B6146", ac: "#E8432A", card: "#FFFFFF", line: "#EFE4C6", acInk: "#FFFFFF" },
  stage: { n: "Stage", bg: "#0D1020", fg: "#F2F3FA", mu: "#A6ABC7", ac: "#FFC22E", card: "#171B33", line: "rgba(255,255,255,.1)", acInk: "#1A1400" },
  court: { n: "Court", bg: "#0E1650", fg: "#FFFFFF", mu: "#B9C1F2", ac: "#FF7A3D", card: "#18216A", line: "rgba(255,255,255,.14)", acInk: "#1A0A00" },
  paper: { n: "Paper", bg: "#F7F6F2", fg: "#15161C", mu: "#5E6070", ac: "#2B44F0", card: "#FFFFFF", line: "#E3E1DA", acInk: "#FFFFFF" },
};

export type SectionKey = "about" | "highlights" | "gallery" | "work" | "testimonials" | "shop" | "contact";
export const SECTIONS = (kind: Kind): [SectionKey, string][] => [
  ["about", kind === "ATHLETE" ? "My game" : "My story"],
  ["highlights", "Highlights"],
  ["gallery", "Gallery"],
  ["work", kind === "ATHLETE" ? "Clinics and appearances" : "Work with me"],
  ["testimonials", "Testimonials"],
  ["shop", "Merch shop"],
  ["contact", kind === "ATHLETE" ? "Contact form" : "Booking form"],
];
export const DEFAULT_SECTIONS: Record<SectionKey, boolean> = {
  about: true,
  highlights: true,
  gallery: true,
  work: true,
  testimonials: true,
  shop: true,
  contact: true,
};

/* ---------- merch ---------- */
export type ProductType = "tee" | "hoodie" | "cap";
export const PRODUCTS: Record<ProductType, { n: string; sug: number; base: number; sizes: string[] }> = {
  tee: { n: "T-shirt", sug: 45000, base: 18000, sizes: ["S", "M", "L", "XL"] },
  hoodie: { n: "Hoodie", sug: 85000, base: 42000, sizes: ["S", "M", "L", "XL"] },
  cap: { n: "Cap", sug: 35000, base: 14000, sizes: ["One size"] },
};
/** Creative keeps 75% of everything above the base cost, rounded to 500. */
export const CREATIVE_SHARE = 0.75;
export const shareOf = (type: string, price: number) => {
  const base = PRODUCTS[type as ProductType]?.base ?? 0;
  return Math.max(0, Math.round(((price - base) * CREATIVE_SHARE) / 500) * 500);
};
export const ORDER_ST = ["Paid", "Printing", "On the way", "Delivered"];
export const MERCH_COLORS = ["#111527", "#FFFFFF", "#2B44F0", "#FFC22E", "#E8432A", "#16834A", "#E9EBF1", "#7A1E3A"];
export const MERCH_INKS = ["#FFFFFF", "#111527", "#FFC22E", "#2B44F0", "#E8432A", "#16834A"];

/* ---------- opportunities ---------- */
export const OPP_TYPES = ["Gig", "Festival", "Brand deal", "Grant", "Casting", "Scholarship", "Competition", "Job", "Trial"];

/* ---------- ads ---------- */
export const AD_PLACEMENTS = ["Banner", "Feed", "Classified"];
export const AD_AUDIENCES = ["All", "Performers", "Athletes"];
export const AD_STATUSES = ["Live", "Scheduled", "In review", "Ended"];
export const AD_RATES: Record<string, number> = { Banner: 150000, Feed: 100000, Classified: 30000 };

export const RESERVED_HANDLES = new Set([
  "app", "admin", "api", "login", "logout", "join", "signup", "settings", "about", "help", "pay", "press", "shop",
  "static", "_next", "photos", "merch", "favicon.ico", "robots.txt", "noa", "bvr",
]);
