import Link from "next/link";
import { Head } from "@/components/Head";
import { Icon } from "@/components/Icon";
import { ActButton } from "@/components/ui/ActButton";
import { db } from "@/lib/db";
import { scoreOpp } from "@/lib/match";
import { fDay, toDateInput } from "@/lib/format";
import { deleteOpportunity, setOppStatus } from "../actions";
import { OppFormButton } from "./OppForm";

export const metadata = { title: "Opportunities" };

export default async function AdminOpps({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s = "live" } = await searchParams;
  const now = new Date();
  const where =
    s === "live"
      ? { status: "PUBLISHED", deadline: { gte: now } }
      : s === "drafts"
        ? { status: "DRAFT" }
        : s === "closed"
          ? { OR: [{ status: "ARCHIVED" }, { status: "PUBLISHED", deadline: { lt: now } }] }
          : {};
  const [opps, profiles] = await Promise.all([
    db.opportunity.findMany({
      where,
      orderBy: { deadline: "asc" },
      include: { states: { select: { saved: true, appliedAt: true, hidden: true } } },
    }),
    db.profile.findMany({ select: { category: true, sub: true, tags: true, city: true }, where: { user: { status: "ACTIVE" } } }),
  ]);
  const chip = (k: string, l: string) => (
    <Link key={k} className={"fchip" + (s === k ? " on" : "")} href={"?s=" + k}>
      {l}
    </Link>
  );
  return (
    <>
      <Head title="Opportunities">
        <OppFormButton className="btn btn-cobalt btn-sm">
          <Icon n="plus" s={16} />
          New opportunity
        </OppFormButton>
      </Head>
      <p className="muted lede2">
        The opportunity feed talent see. Each listing is matched to talent by its tags; the reach column shows how many talent it will reach at 80%+. A crawler can
        feed this list later; for now the team curates it.
      </p>
      <div className="chips">
        {chip("live", "Live")}
        {chip("drafts", "Drafts")}
        {chip("closed", "Closed")}
        {chip("all", "All")}
      </div>
      <div className="box">
        <div className="tbl">
          <table>
            <thead>
              <tr>
                <th>Opportunity</th>
                <th>Type</th>
                <th>Closes</th>
                <th className="r">Matches</th>
                <th className="r">Strong (80%+)</th>
                <th className="r">Saved</th>
                <th className="r">Applied</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {opps.map((o) => {
                const scores = profiles.map((p) => scoreOpp(p, o));
                const closed = o.deadline < now;
                return (
                  <tr key={o.id}>
                    <td>
                      <b>{o.title}</b>
                      {o.sponsored && (
                        <span className="chip c-sun" style={{ marginLeft: 6 }}>
                          Sponsored
                        </span>
                      )}
                      <br />
                      <span className="muted" style={{ fontSize: 12 }}>
                        {o.org} · {o.location} · {o.pay} · tags: {o.tags}
                      </span>
                    </td>
                    <td>{o.type}</td>
                    <td style={{ whiteSpace: "nowrap", color: closed ? "var(--muted)" : undefined }}>{fDay(o.deadline)}</td>
                    <td className="r">{scores.filter((x) => x > 0).length}</td>
                    <td className="r">{scores.filter((x) => x >= 80).length}</td>
                    <td className="r">{o.states.filter((x) => x.saved).length}</td>
                    <td className="r">{o.states.filter((x) => x.appliedAt).length}</td>
                    <td>
                      <span className={"chip " + (o.status === "PUBLISHED" && !closed ? "c-good" : o.status === "DRAFT" ? "c-warn" : "c-info")}>
                        {o.status === "PUBLISHED" ? (closed ? "Closed" : "Live") : o.status === "DRAFT" ? "Draft" : "Archived"}
                      </span>
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <OppFormButton
                        className="ib"
                        initial={{
                          id: o.id,
                          title: o.title,
                          org: o.org,
                          type: o.type,
                          tags: o.tags.split(",").join(", "),
                          location: o.location,
                          deadline: toDateInput(o.deadline),
                          pay: o.pay,
                          source: o.source,
                          url: o.url,
                          details: o.details,
                          status: o.status,
                          sponsored: o.sponsored,
                        }}
                      >
                        Edit
                      </OppFormButton>{" "}
                      {o.status !== "PUBLISHED" ? (
                        <ActButton action={setOppStatus.bind(null, o.id, "PUBLISHED")}>Publish</ActButton>
                      ) : (
                        <ActButton action={setOppStatus.bind(null, o.id, "ARCHIVED")}>Archive</ActButton>
                      )}{" "}
                      <ActButton action={deleteOpportunity.bind(null, o.id)} confirm="Delete this opportunity and everyone's saved/applied state for it?" label="Delete">
                        <Icon n="trash" s={14} />
                      </ActButton>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!opps.length && <div className="empty">Nothing here.</div>}
        </div>
      </div>
    </>
  );
}
