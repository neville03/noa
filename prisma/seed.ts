/**
 * Example data so the app is usable straight after setup.
 * Logins (all passwords "noa-demo-2026"):
 *   admin@noa.ug    BVR console
 *   isaac@noa.ug    performer (singer and guitarist)
 *   ivan@noa.ug     athlete (basketball)
 * npm run db:seed    loads it only into an empty database (safe on a live site)
 * npm run db:reset   wipes everything and reloads it
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();
const PW = "noa-demo-2026";
const day = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(12, 0, 0, 0);
  return d;
};
const iso = (n: number) => day(n).toISOString().slice(0, 10);
const j = JSON.stringify;
const BASE: Record<string, number> = { tee: 18000, hoodie: 42000, cap: 14000 };
const share = (type: string, price: number) => Math.max(0, Math.round(((price - BASE[type]) * 0.75) / 500) * 500);

async function main() {
  if (process.argv.includes("--if-empty") && (await db.user.count()) > 0) {
    console.log("Database already has data, skipping example data.");
    return;
  }
  if (!process.argv.includes("--force") && !process.argv.includes("--if-empty")) {
    console.log("Pass --if-empty (keeps existing data) or --force (wipes everything).");
    return;
  }
  await db.order.deleteMany();
  await db.product.deleteMany();
  await db.opportunityState.deleteMany();
  await db.opportunity.deleteMany();
  await db.enquiry.deleteMany();
  await db.site.deleteMany();
  await db.profile.deleteMany();
  await db.user.deleteMany();
  await db.ad.deleteMany();

  const hash = await bcrypt.hash(PW, 10);

  await db.user.create({ data: { email: "admin@noa.ug", passwordHash: hash, role: "ADMIN" } });

  /* ---------- Isaac: performer ---------- */
  const isaac = await db.user.create({
    data: {
      email: "isaac@noa.ug",
      passwordHash: hash,
      lastSeenAt: day(0),
      createdAt: day(-140),
      profile: {
        create: {
          handle: "isaac",
          name: "Isaac Mugisha",
          firstName: "Isaac",
          title: "Singer and guitarist",
          city: "Kampala",
          kind: "PERFORMER",
          category: "music",
          sub: "vocalist",
          tags: "afrobeat,afro-acoustic,r&b,gospel,guitar,instrumentalist",
          photo: "/photos/singer.webp",
          momo: "MTN 0772 ••• 418",
          whatsapp: "0772000418",
          socials: j({ TikTok: 12400, Instagram: 2100, YouTube: 640, Facebook: 3300 }),
          packages: j([
            { name: "Brand jingle and reel", price: 150000 },
            { name: "Event live set (2 hours)", price: 200000 },
            { name: "Acoustic hour", price: 120000 },
            { name: "Birthday serenade video", price: 30000 },
          ]),
          createdAt: day(-140),
          site: {
            create: {
              theme: "sunny",
              headline: "Afro-acoustic soul for weddings, brands and late nights.",
              story:
                "I'm Isaac, a singer and guitarist from Kireka. I started posting covers from my bedroom in 2022, and now I play weddings, brand launches and late-night sets across Kampala.\n\nMy sound mixes Afro-acoustic guitar with Luganda and English lyrics. Couples book me for the first dance, and brands book me because people stop scrolling when the guitar starts.",
              highlights: j([
                ["2026", "Guitar on Lil Pazo's new single and video"],
                ["2026", "38 paid gigs and counting"],
                ["2025", "Jingle for Juice Bar Kampala reached 210K views"],
                ["2024", "Kireka Youth Fun Day headline act"],
              ]),
              gallery: j([
                { src: "/photos/singer.webp", cap: "Live at the lounge" },
                { src: "/photos/bassist.webp", cap: "With the band" },
                { src: "/photos/studio.webp", cap: "In the studio" },
                { src: "/photos/djembe.webp", cap: "Acoustic sessions" },
              ]),
              testimonials: j([
                ["Isaac turned our launch into the most shared post of the year.", "Juice Bar Kampala"],
                ["Our guests still talk about the first-dance song.", "The Nabukenya family"],
              ]),
              sections: j({ about: true, highlights: true, gallery: true, work: true, testimonials: true, shop: true, contact: true }),
              views: 1840,
            },
          },
        },
      },
    },
    include: { profile: true },
  });

  /* ---------- Ivan: athlete ---------- */
  const ivan = await db.user.create({
    data: {
      email: "ivan@noa.ug",
      passwordHash: hash,
      lastSeenAt: day(-1),
      createdAt: day(-95),
      profile: {
        create: {
          handle: "ivan",
          name: "Ivan Akena",
          firstName: "Ivan",
          title: "Point guard",
          city: "Kampala",
          kind: "ATHLETE",
          category: "sport",
          sub: "basketball",
          tags: "university",
          photo: "/photos/hoops.webp",
          momo: "Airtel 0752 ••• 207",
          whatsapp: "0752000207",
          socials: j({ TikTok: 4100, Instagram: 3800, YouTube: 220 }),
          packages: j([
            { name: "Kids' skills clinic (per session)", price: 50000 },
            { name: "1-on-1 training session", price: 40000 },
            { name: "Brand or event appearance", price: 150000 },
          ]),
          createdAt: day(-95),
          site: {
            create: {
              theme: "fresh",
              headline: "Point guard. Floor general. Student first.",
              story:
                "I started playing on a dusty court in Lira at 12, with a ball we shared between ten of us. Today I run the floor for my university team and coach kids every weekend in Naalya.\n\nI play fast, I see the pass before it opens, and I defend like every possession is the last one. Off the court I'm studying Business, because I want to build something in the game long after I stop playing.",
              highlights: j([
                ["2026", "University league all-star selection"],
                ["2026", "Averaging 14.2 points and 6.1 assists"],
                ["2025", "Started weekend skills clinics for kids in Naalya"],
                ["2024", "National U18 training squad"],
              ]),
              gallery: j([
                { src: "/photos/hoops.webp", cap: "Game night" },
                { src: "/photos/forward.webp", cap: "Free throws" },
                { src: "/photos/courts_aerial.webp", cap: "Home court" },
                { src: "/photos/outdoor_court.webp", cap: "3x3 Saturdays" },
              ]),
              testimonials: j([
                ["Ivan runs our clinics like a pro. The kids ask for him by name.", "Hoops Academy Naalya"],
                ["A coachable, vocal leader on and off the floor.", "Coach Okello, head coach"],
              ]),
              sections: j({ about: true, highlights: true, gallery: true, work: true, testimonials: true, shop: true, contact: true }),
              views: 960,
            },
          },
        },
      },
    },
    include: { profile: true },
  });

  const ip = isaac.profile!.id;
  const vp = ivan.profile!.id;

  /* ---------- merch ---------- */
  const mk = async (profileId: string, p: { type: string; name: string; text: string; color: string; ink: string; font: string; price: number; live: boolean }) =>
    db.product.create({ data: { profileId, ...p } });
  const pIsaac = [
    await mk(ip, { type: "cap", name: "Moves Only cap", text: "MOVES\nONLY", color: "#111527", ink: "#FFC22E", font: "display", price: 35000, live: true }),
    await mk(ip, { type: "tee", name: "Kireka Made tee", text: "KIREKA\nMADE", color: "#FFC22E", ink: "#111527", font: "display", price: 45000, live: true }),
    await mk(ip, { type: "tee", name: "Isaac signature tee", text: "Isaac", color: "#FFFFFF", ink: "#2B44F0", font: "script", price: 45000, live: true }),
    await mk(ip, { type: "hoodie", name: "Crowd Pleaser hoodie", text: "CROWD\nPLEASER", color: "#E9EBF1", ink: "#111527", font: "display", price: 85000, live: false }),
  ];
  const pIvan = [
    await mk(vp, { type: "tee", name: "Akena #7 tee", text: "AKENA\n#7", color: "#2B44F0", ink: "#FFFFFF", font: "display", price: 45000, live: true }),
    await mk(vp, { type: "hoodie", name: "Floor General hoodie", text: "FLOOR\nGENERAL", color: "#111527", ink: "#FFC22E", font: "display", price: 85000, live: true }),
    await mk(vp, { type: "cap", name: "IA7 cap", text: "IA7", color: "#FFFFFF", ink: "#2B44F0", font: "display", price: 35000, live: true }),
  ];
  const order = (profileId: string, prod: { id: string; type: string; price: number }, buyerName: string, size: string, status: number, d: number, qty = 1) =>
    db.order.create({
      data: {
        profileId,
        productId: prod.id,
        buyerName,
        buyerPhone: "07" + Math.floor(10000000 + Math.random() * 89999999),
        address: "Kampala",
        size,
        qty,
        amount: prod.price * qty,
        share: share(prod.type, prod.price) * qty,
        status,
        createdAt: day(d),
      },
    });
  await order(ip, pIsaac[0], "Brian K.", "One size", 0, 0);
  await order(ip, pIsaac[1], "Faith N.", "L", 1, -1);
  await order(ip, pIsaac[0], "Ivan T.", "One size", 2, -2);
  await order(ip, pIsaac[2], "Sarah M.", "M", 3, -6);
  for (let i = 0; i < 18; i++) await order(ip, pIsaac[i % 3], "Fan " + (i + 1), i % 3 === 0 ? "One size" : "M", 3, -10 - i * 7);
  await order(vp, pIvan[0], "Doreen A.", "M", 2, -1);
  await order(vp, pIvan[0], "Hoops Academy", "S", 3, -3, 6);
  for (let i = 0; i < 8; i++) await order(vp, pIvan[i % 3], "Supporter " + (i + 1), i % 3 === 2 ? "One size" : "L", 3, -12 - i * 11);

  /* ---------- booking requests ---------- */
  const enq = (profileId: string, fromName: string, what: string, d: number, when: number | null, budget: number | null, message: string, status = "NEW") =>
    db.enquiry.create({ data: { profileId, fromName, contact: "0772000111", what, eventDate: when === null ? null : iso(when), budget, message, status, createdAt: day(d) } });
  await enq(ip, "Stanbic staff party", "Live acoustic set, 3 hours", 0, 21, 600000, "End-of-year party for 200 staff. Can your drummer join too?");
  await enq(ip, "Aisha (bridal shower)", "Surprise serenade for the bride", -1, 12, 150000, "");
  await enq(ip, "Rolex Hub", "Two brand reels", -3, 8, 250000, "", "REPLIED");
  await enq(ip, "Lil Pazo", "Music video guitarist", -7, 3, 250000, "", "BOOKED");
  await enq(vp, "St. Mary's School, Kisubi", "Two-day basketball clinic for 40 students", 0, 18, 400000, "Our PE department would like a clinic for our junior team.");
  await enq(vp, "Coach (US junior college)", "Request for transcript and full game film", -1, null, null, "Saw the highlight reel on your profile. Can you share full game footage and your transcript?");
  await enq(vp, "FitFuel Drinks", "Brand appearance at Lugogo", -4, 5, 150000, "", "BOOKED");

  /* ---------- more talent for the console ---------- */
  const others: [string, string, string, string, string, string, number][] = [
    ["Sandra Namubiru", "sandra", "Vocalist", "Entebbe", "music", "vocalist", -60],
    ["DJ Kanyo", "djkanyo", "DJ", "Kampala", "music", "dj", -200],
    ["Peter Ochieng", "peter", "Striker", "Jinja", "sport", "football", -20],
    ["Akiki Atwine", "akiki", "Saxophonist", "Mbarara", "music", "instrumentalist", -75],
    ["Martha Apio", "martha", "Wing attack", "Gulu", "sport", "netball", -33],
    ["Ronnie Ssali", "ronnie", "Stand-up comedian", "Kampala", "comedy", "standup", -150],
    ["Joan Nakato", "joan", "Dancer", "Mukono", "dance", "dancer", -9],
    ["Brian Tumusiime", "brian", "Pianist", "Kampala", "music", "instrumentalist", -45],
    ["Grace Auma", "grace", "MC and host", "Kampala", "comedy", "mc", -3],
  ];
  for (const [name, handle, title, city, category, sub, d] of others) {
    await db.user.create({
      data: {
        email: handle + "@example.com",
        passwordHash: hash,
        createdAt: day(d),
        lastSeenAt: day(Math.min(0, d + 5)),
        profile: {
          create: {
            handle,
            name,
            firstName: name.split(" ")[0],
            title,
            city,
            kind: category === "sport" ? "ATHLETE" : "PERFORMER",
            category,
            sub,
            createdAt: day(d),
            site: { create: { headline: title + " based in " + city + ".", sections: j({}), views: Math.floor(Math.random() * 600) } },
          },
        },
      },
    });
  }

  /* ---------- opportunities ---------- */
  const O: [string, string, string, string, string, number, string, string, number?][] = [
    ["Vocalists for a New Year's Eve hotel gala", "Lakeside hotel, Entebbe", "Gig", "music,vocalist,band,gospel,r&b,afrobeat", "Entebbe", 9, "UGX 600,000", "Facebook page"],
    ["Session guitarist for a gospel album", "Independent studio, Ntinda", "Gig", "music,instrumentalist,guitar,gospel,vocalist", "Kampala", 12, "UGX 120,000 per song", "X post"],
    ["Artist applications open for a 2027 river festival", "Music festival, Jinja", "Festival", "music,band,vocalist,dj,rapper,afrobeat", "Jinja", 30, "Fee plus travel", "Festival website"],
    ["Drinks brand wants an Afro-acoustic jingle", "Beverage company, Kampala", "Brand deal", "music,vocalist,producer,instrumentalist,afrobeat,afro-acoustic", "Kampala", 14, "UGX 1,500,000", "LinkedIn", -1],
    ["Creative arts grant for young musicians", "Arts foundation", "Grant", "music,vocalist,instrumentalist,band,producer", "Uganda", 40, "Up to UGX 5,000,000", "Newspaper notice"],
    ["Paid open-mic slots, Thursdays", "Lounge, Kololo", "Gig", "music,comedy,standup,vocalist,instrumentalist,rapper", "Kampala", 6, "UGX 80,000 per slot", "Instagram"],
    ["Music video casting: dancers and models", "Video production house", "Casting", "dance,dancer,vixen,choreo,afro,dancehall", "Kampala", 5, "UGX 250,000 per day", "Instagram"],
    ["New-act showcase at a comedy festival", "Comedy collective", "Festival", "comedy,standup,skits", "Kampala", 18, "Showcase fee", "Event page"],
    ["MC needed for a bank's year-end party", "Events agency", "Gig", "comedy,mc", "Kampala", 10, "UGX 800,000", "WhatsApp group"],
    ["US junior college coaches reviewing East African game film", "Recruiting network", "Scholarship", "sport,basketball,university,school", "Online", 25, "Scholarship pathway", "Recruiting forum"],
    ["3x3 basketball tournament with a prize pool", "Community league", "Competition", "sport,basketball", "Kampala", 8, "UGX 3,000,000 pool", "Facebook event"],
    ["Weekend coaches for a youth basketball academy", "Basketball academy, Naalya", "Job", "sport,basketball,university,club", "Kampala", 15, "UGX 60,000 per session", "Job board"],
    ["Sports drink seeks university athletes for a campaign", "Sports nutrition brand", "Brand deal", "sport,basketball,football,netball,athletics,university", "Kampala", 11, "UGX 400,000 plus product", "LinkedIn", -2],
    ["Open trials for an under-23 basketball squad", "Basketball federation programme", "Trial", "sport,basketball,club,university", "Kampala", 20, "Selection", "Federation notice"],
    ["Football club open trials", "Premier league club academy", "Trial", "sport,football", "Wakiso", 13, "Selection", "Club website"],
    ["Wedding band wanted for December weekends", "Wedding planner", "Gig", "music,band,vocalist,instrumentalist,dj", "Kampala", 7, "UGX 1,800,000", "WhatsApp group"],
    ["Church seeks a keyboard player and vocalist for Christmas services", "Church, Muyenga", "Gig", "music,vocalist,instrumentalist,gospel,piano or keys", "Kampala", 16, "UGX 300,000", "Facebook group", -1],
    ["Phone brand looking for performers for a TikTok challenge", "Mobile phone brand", "Brand deal", "music,dance,comedy,sport,skits,dancer,vocalist", "Online", 9, "UGX 500,000", "TikTok"],
    ["Inter-university basketball invitational: player registration", "University sports office", "Competition", "sport,basketball,university", "Kampala", 12, "Trophy and scouts", "University website"],
  ];
  const opps = [];
  for (const [title, org, type, tags, location, dl, pay, source, created] of O) {
    opps.push(await db.opportunity.create({ data: { title, org, type, tags, location, deadline: day(dl), pay, source, createdAt: day(created ?? -10) } }));
  }
  await db.opportunity.create({
    data: { title: "Gospel choir director, part-time", org: "Church, Ntinda", type: "Job", tags: "music,vocalist,gospel", location: "Kampala", deadline: day(-3), pay: "UGX 400,000 / month", status: "PUBLISHED", source: "Notice board" },
  });
  await db.opportunity.create({
    data: { title: "Draft: Corporate team-building drummers", org: "HR consultancy", type: "Gig", tags: "music,instrumentalist,drums", location: "Kampala", deadline: day(22), pay: "TBC", status: "DRAFT" },
  });
  await db.opportunityState.create({ data: { profileId: ip, opportunityId: opps[0].id, appliedAt: day(-2), application: "Hello, I'm Isaac..." } });
  await db.opportunityState.create({ data: { profileId: ip, opportunityId: opps[4].id, saved: true } });
  await db.opportunityState.create({ data: { profileId: vp, opportunityId: opps[9].id, saved: true } });

  /* ---------- ads ---------- */
  const ads: [string, string, string, string, string, string, number, number, number, string, string?][] = [
    ["KeyNotes Music Shop", "Yamaha keyboards from UGX 1.2M", "Free delivery in Kampala this month", "Banner", "Performers", "Live", 18420, 612, 150000, "Shop now"],
    ["Ntinda Sound Studio", "30% off studio hours, weekdays", "Engineer included", "Feed", "Performers", "Live", 9310, 401, 100000, "Book studio"],
    ["Court Kings Sportswear", "Basketball shoes, student prices", "Show your Noa profile for 10% off", "Feed", "Athletes", "Live", 7740, 298, 100000, "See shoes"],
    ["LensUp Rentals", "Camera and lighting kits by the day", "Perfect for highlight reels and music videos", "Classified", "All", "Live", 4120, 166, 30000, "Call"],
    ["Vulkan Sports Arena", "Premium 7-aside football turf", "Book online. Tournaments and leagues, Bunamwaya", "Banner", "Athletes", "Live", 12650, 503, 150000, "Book a pitch", "/photos/ad_vulkan.webp"],
    ["Alliance Française Kampala", "Record, mix or master your music", "Music studio sessions with expert producers", "Banner", "Performers", "Live", 14210, 577, 150000, "Book a session", "/photos/ad_af_studio.webp"],
    ["Eden Fitness & Wellness", "The easiest way to build momentum", "Gym and classes at The Village Mall, Bugolobi", "Feed", "Athletes", "Live", 8120, 344, 100000, "Visit gym", "/photos/ad_eden.webp"],
    ["Alliance Française Kampala", "Sound and light equipment rental", "Pro gear for concerts, conferences and celebrations", "Feed", "Performers", "Live", 6930, 281, 100000, "Hire gear", "/photos/ad_af_sound.webp"],
    ["FitFuel Drinks", "Athletes wanted for a summer campaign", "Paid campaign, apply through Noa", "Feed", "Athletes", "Scheduled", 0, 0, 100000, "Apply"],
    ["SVD Sports", "Football turf construction", "Artificial turf, drainage and LED flood lights", "Classified", "Athletes", "In review", 0, 0, 30000, "Get a quote", "/photos/ad_svd.webp"],
  ];
  for (const [advertiser, title, sub, placement, audience, status, impressions, clicks, rate, cta, image] of ads) {
    await db.ad.create({ data: { advertiser, title, sub, placement, audience, status, impressions, clicks, rate, cta, image: image ?? null } });
  }

  console.log("Seeded. Sign in with admin@noa.ug, isaac@noa.ug or ivan@noa.ug, password:", PW);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
