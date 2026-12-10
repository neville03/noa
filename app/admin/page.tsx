import Link from "next/link";
import { Head } from "@/components/Head";
import { db } from "@/lib/db";
import { TAX } from "@/lib/catalog";
import { ago, fmt, monthShort, short } from "@/lib/format";

export const metadata = { title: "BVR console" };

export default async function AdminOverview() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const sixAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const d30 = new Date(Date.now() - 30 * 864e5);

  const [profiles, users, orders, enq30, applied30, ads, views, opps, recent] = await Promise.all([
    db.profile.findMany({ select: { category: true, createdAt: true } }),
    db.user.findMany({ where: { role: "CREATIVE" }, select: { lastSeenAt: true, status: true } }),
    db.order.findMany({ where: { status: { gte: 0 }, createdAt: { gte: sixAgo } }, select: { amount: true, share: true, createdAt: true, product: { select: { type: true } }, qty: true } }),
    db.enquiry.count({ where: { createdAt: { gte: d30 } } }),
    db.opportunityState.count({ where: { appliedAt: { gte: d30 } } }),
    db.ad.findMany({ where: { status: "Live" } }),
    db.site.aggregate({ _sum: { views: true } }),
    db.opportunity.count({ where: { status: "PUBLISHED", deadline: { gte: now } } }),
    db.profile.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { user: { select: { email: true } } } }),
  ]);

  const BASE: Record<string, number> = { tee: 18000, hoodie: 42000, cap: 14000 };
  const months: { label: string; gmv: number; signups: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const s = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const e = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    months.push({
      label: monthShort(s.getMonth()),
      gmv: orders.filter((o) => o.createdAt >= s && o.createdAt < e).reduce((a, o) => a + o.amount, 0),
      signups: profiles.filter((p) => p.createdAt >= s && p.createdAt < e).length,
    });
  }
  const mOrders = orders.filter((o) => o.createdAt >= monthStart);
  const gmv = mOrders.reduce((a, o) => a + o.amount, 0);
  const noaMerch = mOrders.reduce((a, o) => a + (o.amount - (BASE[o.product.type] ?? 0) * o.qty - o.share), 0);
  const adRev = ads.reduce((a, x) => a + x.rate * 4, 0);
  const active = users.filter((u) => u.lastSeenAt && u.lastSeenAt >= d30).length;
  const byCat = Object.keys(TAX).map((k) => [TAX[k].n, profiles.filter((p) => p.category === k).length] as const);
  const maxCat = Math.max(1, ...byCat.map((x) => x[1]));
  const maxSign = Math.max(1, ...months.map((m) => m.signups));

  return (
    <>
      <Head title="BVR console" />
      <p className="muted lede2">Everyone using Noa, money moving through merch, and BVR&apos;s own numbers. Talent never sees this.</p>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="kpi hl">
          <span className="l">BVR revenue this month</span>
          <span className="v">{fmt(noaMerch + adRev)}</span>
          <span className="s">UGX · merch margin + ads</span>
        </div>
        <div className="kpi">
          <span className="l">Talent on Noa</span>
          <span className="v">{fmt(profiles.length)}</span>
          <span className="s">{active} active in 30 days</span>
        </div>
        <div className="kpi">
          <span className="l">Merch sold this month</span>
          <span className="v">{short(gmv)}</span>
          <span className="s">UGX from {mOrders.length} orders</span>
        </div>
        <div className="kpi">
          <span className="l">Website visits</span>
          <span className="v">{short(views._sum.views ?? 0)}</span>
          <span className="s">all time, all talent sites</span>
        </div>
      </div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="kpi">
          <span className="l">Booking requests</span>
          <span className="v">{enq30}</span>
          <span className="s">last 30 days</span>
        </div>
        <div className="kpi">
          <span className="l">Applications sent</span>
          <span className="v">{applied30}</span>
          <span className="s">last 30 days</span>
        </div>
        <div className="kpi">
          <span className="l">Open opportunities</span>
          <span className="v">{opps}</span>
          <span className="s">
            <Link href="/admin/opportunities">manage</Link>
          </span>
        </div>
        <div className="kpi">
          <span className="l">Live ad campaigns</span>
          <span className="v">{ads.length}</span>
          <span className="s">≈ {short(adRev)} UGX / month</span>
        </div>
      </div>

      <div className="grid g2">
        <div className="box">
          <h2>New talent by month</h2>
          <div className="bars">
            {months.map((m, i) => (
              <div className={"c" + (i === 5 ? " now" : "")} key={m.label}>
                <b>{m.signups}</b>
                <div className="bar" style={{ height: (m.signups / maxSign) * 120 + 4 }} />
              </div>
            ))}
          </div>
          <div className="xl">
            {months.map((m) => (
              <span key={m.label}>{m.label}</span>
            ))}
          </div>
        </div>
        <div className="box">
          <h2>Talent by category</h2>
          {byCat.map(([l, v]) => (
            <div className="hbar" key={l} style={{ gridTemplateColumns: "150px minmax(0,1fr) 60px" }}>
              <span>{l}</span>
              <div className="t">
                <i style={{ width: (v / maxCat) * 100 + "%", background: "var(--cobalt)" }} />
              </div>
              <span>{v}</span>
            </div>
          ))}
          <h2 style={{ marginTop: 18 }}>Merch sales by month (UGX)</h2>
          {months.map((m) => (
            <div className="hbar" key={m.label} style={{ gridTemplateColumns: "60px minmax(0,1fr) 90px" }}>
              <span>{m.label}</span>
              <div className="t">
                <i style={{ width: (m.gmv / Math.max(1, ...months.map((x) => x.gmv))) * 100 + "%", background: "var(--sun)" }} />
              </div>
              <span>{short(m.gmv)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="box" style={{ marginTop: 14 }}>
        <h2>
          Newest talent
          <Link className="ib r" href="/admin/talent">
            All talent
          </Link>
        </h2>
        <div className="list">
          {recent.map((p) => (
            <div className="it" key={p.id}>
              <div className="bd">
                <b>{p.name}</b>
                <span className="muted" style={{ display: "block", fontSize: 13 }}>
                  {p.title} · {p.city} · {p.user.email}
                </span>
              </div>
              <span className="muted" style={{ fontSize: 13 }}>
                joined {ago(p.createdAt)}
              </span>
              <Link className="ib" href={"/" + p.handle} target="_blank">
                Site
              </Link>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
