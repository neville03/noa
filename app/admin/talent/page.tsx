import Link from "next/link";
import { Head } from "@/components/Head";
import { ActButton } from "@/components/ui/ActButton";
import { db } from "@/lib/db";
import { TAX } from "@/lib/catalog";
import { ago, fmt } from "@/lib/format";
import { setUserStatus } from "../actions";

export const metadata = { title: "Talent" };

export default async function TalentPage({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }) {
  const { q = "", cat = "" } = await searchParams;
  const term = q.trim();
  const all = await db.profile.findMany({
    where: {
      ...(cat ? { category: cat } : {}),
    },
    include: {
      user: { select: { id: true, email: true, status: true, lastSeenAt: true } },
      site: { select: { views: true, published: true } },
      _count: { select: { enquiries: true, orders: true, oppStates: { where: { appliedAt: { not: null } } } } },
      products: { where: { live: true }, select: { id: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 1000,
  });
  // Filtered here so search is case-insensitive on both SQLite and Postgres.
  const t = term.toLowerCase();
  const profiles = (t ? all.filter((p) => [p.name, p.handle, p.city, p.user.email].some((v) => v.toLowerCase().includes(t))) : all).slice(0, 200);
  return (
    <>
      <Head title="Talent" />
      <form className="search">
        <input name="q" defaultValue={q} placeholder="Search name, email, web address or city" aria-label="Search talent" />
        <select name="cat" defaultValue={cat} aria-label="Category">
          <option value="">All categories</option>
          {Object.entries(TAX).map(([k, v]) => (
            <option key={k} value={k}>
              {v.n}
            </option>
          ))}
        </select>
        <button className="btn btn-quiet btn-sm">Filter</button>
      </form>
      <div className="box">
        <div className="tbl">
          <table>
            <thead>
              <tr>
                <th>Talent</th>
                <th>Type</th>
                <th>City</th>
                <th className="r">Site visits</th>
                <th className="r">Requests</th>
                <th className="r">Applications</th>
                <th className="r">Live merch</th>
                <th className="r">Orders</th>
                <th>Last seen</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {profiles.map((p) => (
                <tr key={p.id}>
                  <td>
                    <b>{p.name}</b>
                    <br />
                    <span className="muted" style={{ fontSize: 12 }}>
                      {p.user.email} · noa.ug/{p.handle}
                    </span>
                  </td>
                  <td>
                    {TAX[p.category]?.subs[p.sub] ?? p.sub}
                    <br />
                    <span className="muted" style={{ fontSize: 12 }}>
                      {TAX[p.category]?.n}
                    </span>
                  </td>
                  <td>{p.city}</td>
                  <td className="r">{fmt(p.site?.views ?? 0)}</td>
                  <td className="r">{p._count.enquiries}</td>
                  <td className="r">{p._count.oppStates}</td>
                  <td className="r">{p.products.length}</td>
                  <td className="r">{p._count.orders}</td>
                  <td className="muted" style={{ fontSize: 13 }}>
                    {p.user.lastSeenAt ? ago(p.user.lastSeenAt) : "never"}
                  </td>
                  <td>
                    {p.user.status === "ACTIVE" ? <span className="chip c-good">Active</span> : <span className="chip c-bad">Paused</span>}
                    {p.site?.published === false && (
                      <span className="chip c-warn" style={{ marginLeft: 4 }}>
                        Site hidden
                      </span>
                    )}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <Link className="ib" href={"/" + p.handle} target="_blank">
                      Site
                    </Link>{" "}
                    {p.user.status === "ACTIVE" ? (
                      <ActButton action={setUserStatus.bind(null, p.user.id, "SUSPENDED")} confirm={"Pause " + p.name + "? Their site goes offline and they can't sign in."}>
                        Pause
                      </ActButton>
                    ) : (
                      <ActButton action={setUserStatus.bind(null, p.user.id, "ACTIVE")}>Restore</ActButton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!profiles.length && <div className="empty">No talent matches that search.</div>}
        </div>
      </div>
    </>
  );
}
