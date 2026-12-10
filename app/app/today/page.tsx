import Link from "next/link";
import { Head } from "@/components/Head";
import { Icon, NoaMark } from "@/components/Icon";
import { AdBanner } from "@/components/AdViews";
import { ActButton } from "@/components/ui/ActButton";
import { requireCreative } from "@/lib/auth";
import { db } from "@/lib/db";
import { adsFor } from "@/lib/ads";
import { pj } from "@/lib/json";
import { scoreOpp } from "@/lib/match";
import { pkgFor, ORDER_ST, type Kind } from "@/lib/catalog";
import { ago, fDay, fmt, greeting, rel, ugx, waLink } from "@/lib/format";
import { setEnquiryStatus } from "../actions";

export const metadata = { title: "Today" };

type Nudge = { icon: string; title: string; body: string; href: string; cta: string };

export default async function TodayPage() {
  const { profile, site } = await requireCreative();
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [enquiries, opps, states, products, orders, monthOrders, banner] = await Promise.all([
    db.enquiry.findMany({ where: { profileId: profile.id, status: { in: ["NEW", "REPLIED"] } }, orderBy: { createdAt: "desc" }, take: 8 }),
    db.opportunity.findMany({ where: { status: "PUBLISHED", deadline: { gte: new Date() } } }),
    db.opportunityState.findMany({ where: { profileId: profile.id } }),
    db.product.findMany({ where: { profileId: profile.id } }),
    db.order.findMany({ where: { profileId: profile.id }, include: { product: true }, orderBy: { createdAt: "desc" }, take: 4 }),
    db.order.findMany({ where: { profileId: profile.id, status: { gte: 0 }, createdAt: { gte: monthStart } } }),
    adsFor("Banner", profile.kind, 1),
  ]);

  const st = new Map(states.map((s) => [s.opportunityId, s]));
  const matches = opps
    .filter((o) => !st.get(o.id)?.hidden)
    .map((o) => ({ ...o, score: scoreOpp(profile, o), applied: !!st.get(o.id)?.appliedAt }))
    .filter((o) => o.score > 0)
    .sort((a, b) => b.score - a.score);
  const strong = matches.filter((o) => o.score >= 80 && !o.applied);
  const newEnq = enquiries.filter((e) => e.status === "NEW");
  const merchMonth = monthOrders.reduce((a, o) => a + o.share, 0);
  const openOrders = orders.filter((o) => o.status >= 0 && o.status < 3).length;
  const gallery = pj<unknown[]>(site?.gallery, []);
  const packages = pj<{ name: string; price: number }[]>(profile.packages, []);
  const bench = pkgFor(profile.sub, profile.kind as Kind);

  /* What Noa noticed: the few things most worth doing next. */
  const nudges: Nudge[] = [];
  if (newEnq.length)
    nudges.push({
      icon: "chat",
      title: newEnq.length + " booking request" + (newEnq.length > 1 ? "s" : "") + " waiting",
      body: "Clients who hear back within an hour book far more often.",
      href: "#requests",
      cta: "Reply",
    });
  if (strong.length)
    nudges.push({
      icon: "flag",
      title: strong.length + " opportunit" + (strong.length > 1 ? "ies match" : "y matches") + " you 80%+",
      body: "Top match: " + strong[0].title + ". Closes " + fDay(strong[0].deadline) + ".",
      href: "/app/opportunities",
      cta: "See matches",
    });
  if (!site?.story || !site.headline)
    nudges.push({ icon: "page", title: "Finish your website story", body: "A headline and a short story turn visitors into bookings.", href: "/app/website", cta: "Write it" });
  else if (gallery.length < 3)
    nudges.push({ icon: "up", title: "Add your best photos", body: "Sites with 3 or more photos get booked more. Your first photo is the cover.", href: "/app/website", cta: "Upload" });
  if (!products.some((p) => p.live))
    nudges.push({ icon: "shirt", title: "Your shop is empty", body: "Talent with merch earn between gigs. Design your first item in two minutes.", href: "/app/merch", cta: "Design" });
  if (packages[0] && packages[0].price < bench[0][1] * 0.8)
    nudges.push({
      icon: "chart",
      title: "Your prices look low",
      body: "Similar talent charge from " + ugx(bench[0][1]) + " for " + bench[0][0].toLowerCase() + ".",
      href: "/app/settings#packages",
      cta: "Review",
    });

  const line =
    greeting() +
    " " +
    profile.firstName +
    ". " +
    (newEnq.length ? "You have " + newEnq.length + " new booking request" + (newEnq.length > 1 ? "s" : "") + ". " : "No new booking requests. ") +
    (strong.length ? strong.length + " strong opportunit" + (strong.length > 1 ? "ies" : "y") + " to look at. " : "") +
    (openOrders ? openOrders + " merch order" + (openOrders > 1 ? "s are" : " is") + " being printed or delivered." : "");

  return (
    <>
      <Head title="Today">
        <Link className="btn btn-quiet btn-sm" href={"/" + profile.handle} target="_blank">
          <Icon n="eye" s={16} />
          View my site
        </Link>
        <Link className="btn btn-cobalt btn-sm" href="/app/opportunities">
          <Icon n="spark" s={16} />
          Find work
        </Link>
      </Head>

      <div className="box" style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 14 }}>
        <span style={{ flex: "none", display: "flex" }}>
          <NoaMark size={40} />
        </span>
        <p style={{ fontSize: 17 }}>{line}</p>
      </div>

      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="kpi hl">
          <span className="l">Website visitors</span>
          <span className="v">{fmt(site?.views ?? 0)}</span>
          <span className="s">noa.ug/{profile.handle}</span>
        </div>
        <div className={"kpi" + (newEnq.length ? " alert" : "")}>
          <span className="l">New booking requests</span>
          <span className="v">{newEnq.length}</span>
          <span className="s">from your website form</span>
        </div>
        <div className="kpi">
          <span className="l">Strong matches</span>
          <span className="v">{strong.length}</span>
          <span className="s">opportunities at 80%+</span>
        </div>
        <div className="kpi">
          <span className="l">Merch this month</span>
          <span className="v">{fmt(merchMonth)}</span>
          <span className="s">UGX, your share</span>
        </div>
      </div>

      {nudges.length > 0 && (
        <>
          <h2 className="secthead">Noa noticed</h2>
          <div className="nudges">
            {nudges.slice(0, 4).map((n) => (
              <div className="nudge" key={n.title}>
                <div className="ic">
                  <Icon n={n.icon} s={18} />
                </div>
                <div className="bd">
                  <b>{n.title}</b>
                  <span style={{ display: "block", fontSize: 14 }} className="muted">
                    {n.body}
                  </span>
                </div>
                <Link className="ib ib-go" href={n.href}>
                  {n.cta}
                </Link>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="grid g-today">
        <div className="box" id="requests">
          <h2>Booking requests</h2>
          <div className="list">
            {enquiries.length ? (
              enquiries.map((e) => {
                const reply =
                  "Hi " + e.fromName + ", it's " + profile.firstName + ". Thanks for your request (" + e.what + "). " + (e.eventDate ? "I'm checking " + fDay(new Date(e.eventDate)) + " now. " : "");
                return (
                  <div className="it" key={e.id} style={{ alignItems: "flex-start" }}>
                    <div className="ic">
                      <Icon n="chat" s={19} />
                    </div>
                    <div className="bd">
                      <b>{e.fromName}</b>
                      <span className="muted" style={{ display: "block", fontSize: 14 }}>
                        {e.what}
                        {e.eventDate ? " · " + fDay(new Date(e.eventDate)) : ""}
                        {e.budget ? " · budget " + ugx(e.budget) : ""}
                      </span>
                      {e.message && <p style={{ fontSize: 14, marginTop: 4 }}>“{e.message}”</p>}
                      <div className="acts" style={{ justifyContent: "flex-start", marginTop: 8 }}>
                        {e.contact && (
                          <a className="ib ib-go" href={waLink(e.contact, reply)} target="_blank" rel="noopener">
                            <Icon n="chat" s={14} />
                            Reply on WhatsApp
                          </a>
                        )}
                        {e.status === "NEW" && <ActButton action={setEnquiryStatus.bind(null, e.id, "REPLIED")}>Mark replied</ActButton>}
                        <ActButton action={setEnquiryStatus.bind(null, e.id, "BOOKED")}>
                          <Icon n="check" s={14} />
                          Booked
                        </ActButton>
                        <ActButton action={setEnquiryStatus.bind(null, e.id, "DECLINED")}>Decline</ActButton>
                      </div>
                    </div>
                    <span className={"chip " + (e.status === "NEW" ? "c-warn" : "c-info")}>{e.status === "NEW" ? "New" : "Replied"}</span>
                  </div>
                );
              })
            ) : (
              <div className="empty">No open requests. Share your website link in your bio to get booked.</div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
          <div className="box">
            <h2>
              Best opportunities
              <Link className="ib r" href="/app/opportunities">
                All
              </Link>
            </h2>
            <div className="list">
              {matches.slice(0, 3).map((o) => (
                <div className="it" key={o.id}>
                  <div className="ring" style={{ ["--p" as string]: o.score, width: 44, height: 44 }}>
                    <span style={{ width: 34, height: 34, fontSize: 12 }}>{o.score}</span>
                  </div>
                  <div className="bd">
                    <b style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{o.title}</b>
                    <span className="muted" style={{ fontSize: 13 }}>
                      {o.type} · {o.pay} · closes {rel(o.deadline).toLowerCase()}
                    </span>
                  </div>
                </div>
              ))}
              {!matches.length && <div className="empty">Noa is still looking. Check back tomorrow.</div>}
            </div>
          </div>
          <div className="box">
            <h2>
              Merch orders
              <Link className="ib r" href="/app/merch?tab=orders">
                All
              </Link>
            </h2>
            <div className="list">
              {orders.map((o) => (
                <div className="it" key={o.id}>
                  <div className="ic">
                    <Icon n="shirt" s={19} />
                  </div>
                  <div className="bd">
                    <b>{o.product.name}</b>
                    <span className="muted" style={{ fontSize: 13, display: "block" }}>
                      {o.buyerName} · size {o.size} · {ago(o.createdAt)}
                    </span>
                  </div>
                  <span className={"chip " + (o.status === 3 ? "c-good" : o.status < 0 ? "c-bad" : "c-info")}>{o.status < 0 ? "Cancelled" : ORDER_ST[o.status]}</span>
                </div>
              ))}
              {!orders.length && <div className="empty">No orders yet.</div>}
            </div>
          </div>
        </div>
      </div>

      {banner[0] && <AdBanner a={banner[0]} />}
    </>
  );
}
