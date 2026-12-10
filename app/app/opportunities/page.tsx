import Link from "next/link";
import { Head } from "@/components/Head";
import { Icon } from "@/components/Icon";
import { AdCard } from "@/components/AdViews";
import { ActButton, Toggle } from "@/components/ui/ActButton";
import { requireCreative } from "@/lib/auth";
import { db } from "@/lib/db";
import { adsFor } from "@/lib/ads";
import { fitReasons, scoreOpp } from "@/lib/match";
import { daysFromNow, fDay, fmt } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { hideOpp, setOppAlerts, toggleSaveOpp } from "../actions";
import { ApplyButton } from "./ApplyButton";

export const metadata = { title: "Opportunities" };

export default async function OpportunitiesPage({ searchParams }: { searchParams: Promise<{ f?: string; sort?: string }> }) {
  const { profile } = await requireCreative();
  const { f = "all", sort = "match" } = await searchParams;
  const [opps, states, ads] = await Promise.all([
    db.opportunity.findMany({ where: { status: "PUBLISHED", deadline: { gte: new Date(Date.now() - 864e5) } } }),
    db.opportunityState.findMany({ where: { profileId: profile.id } }),
    adsFor("Feed", profile.kind, 2),
  ]);
  const st = new Map(states.map((s) => [s.opportunityId, s]));
  const weekAgo = Date.now() - 3 * 864e5;
  let all = opps
    .map((o) => ({ ...o, score: scoreOpp(profile, o), state: st.get(o.id), isNew: o.createdAt.getTime() > weekAgo }))
    .filter((o) => o.score > 0);
  const hiddenCount = all.filter((o) => o.state?.hidden).length;
  const types = [...new Set(all.filter((o) => !o.state?.hidden).map((o) => o.type))];
  const savedN = all.filter((o) => o.state?.saved).length;
  const appliedN = all.filter((o) => o.state?.appliedAt).length;

  if (f === "saved") all = all.filter((o) => o.state?.saved);
  else if (f === "applied") all = all.filter((o) => o.state?.appliedAt);
  else if (f === "hidden") all = all.filter((o) => o.state?.hidden);
  else all = all.filter((o) => !o.state?.hidden && (f === "all" || o.type === f));
  all.sort(sort === "deadline" ? (a, b) => a.deadline.getTime() - b.deadline.getTime() : (a, b) => Number(b.isNew) - Number(a.isNew) || b.score - a.score);

  const q = (k: string, v: string) => {
    const p = new URLSearchParams({ f, sort, [k]: v });
    return "?" + p.toString();
  };
  const chip = (key: string, label: string) => (
    <Link key={key} className={"fchip" + (f === key ? " on" : "")} href={q("f", key)}>
      {label}
    </Link>
  );
  const link = siteUrl(profile.handle);
  const draft = (title: string, deadline: Date) =>
    `Hello,\n\nI'm ${profile.name}, ${profile.title.toLowerCase()} based in ${profile.city}. I saw your call for "${title}" and I'd love to be considered.\n\n` +
    (profile.kind === "ATHLETE"
      ? `My player profile, stats and highlights are here: ${link}. A coach reference is available on request.`
      : `My work, rates and recent highlights are here: ${link}.`) +
    `\n\nI'm available before ${fDay(deadline)} and happy to share anything else you need.\n\nThank you,\n${profile.name}`;

  const items: React.ReactNode[] = [];
  all.forEach((o, i) => {
    const why = fitReasons(profile, o);
    const soon = daysFromNow(o.deadline) <= 7;
    items.push(
      <article className={"opp" + (o.isNew ? " new" : "")} key={o.id}>
        <div className="ring" style={{ ["--p" as string]: o.score }}>
          <span>{o.score}%</span>
        </div>
        <div className="bd">
          <div className="otop" style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            {o.isNew && <span className="chip c-sun">New</span>}
            <span className="chip c-info">{o.type}</span>
            {o.sponsored && <span className="chip c-sun">Sponsored</span>}
            {o.source && <span className="osrc muted" style={{ fontSize: 13 }}>Found on {o.source}</span>}
          </div>
          <h3>{o.title}</h3>
          <p className="muted">
            {o.org} · {o.location}
          </p>
          <div className="ometa" style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 14 }}>
            <span style={{ display: "inline-flex", gap: 5, alignItems: "center" }}>
              <Icon n="money" s={14} />
              {o.pay}
            </span>
            <span style={{ display: "inline-flex", gap: 5, alignItems: "center", color: soon ? "var(--bad)" : undefined, fontWeight: soon ? 700 : undefined }}>
              <Icon n="cal" s={14} />
              Closes {fDay(o.deadline)}
            </span>
          </div>
          {o.details && <p style={{ fontSize: 14 }}>{o.details}</p>}
          {why.length > 0 && (
            <p className="why" style={{ fontSize: 13, color: "var(--good)", fontWeight: 600 }}>
              Fits you: {why.join(" · ")}
            </p>
          )}
          <div className="acts" style={{ justifyContent: "flex-start", display: "flex", gap: 6, flexWrap: "wrap" }}>
            {o.state?.appliedAt ? <span className="chip c-good">Applied {fDay(o.state.appliedAt)}</span> : <ApplyButton id={o.id} title={o.title} draft={draft(o.title, o.deadline)} />}
            <ActButton action={toggleSaveOpp.bind(null, o.id)}>{o.state?.saved ? "Saved ✓" : "Save"}</ActButton>
            {o.url && (
              <a className="ib" href={o.url} target="_blank" rel="noopener">
                Source
              </a>
            )}
            {o.state?.hidden ? (
              <ActButton action={hideOpp.bind(null, o.id, false)}>Show again</ActButton>
            ) : (
              <ActButton action={hideOpp.bind(null, o.id, true)}>Not for me</ActButton>
            )}
          </div>
        </div>
      </article>,
    );
    if (f === "all" && i === 1 && ads[0]) items.push(<AdCard key="ad0" a={ads[0]} />);
    if (f === "all" && i === 5 && ads[1]) items.push(<AdCard key="ad1" a={ads[1]} />);
  });

  return (
    <>
      <Head title="Opportunities" />
      <div className="scanbar">
        <span className="pulse" />
        <div>
          <b style={{ display: "block" }}>Noa is matching {fmt(opps.length)} open opportunities to you</b>
          <span className="muted" style={{ fontSize: 14 }}>
            Gigs, brand calls, festivals, castings, grants, trials and scholarships, checked daily by the Noa team.
          </span>
        </div>
        <label className="alertt" style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 600, fontSize: 14 }}>
          <span>WhatsApp me 85%+ matches</span>
          <Toggle on={profile.oppAlerts} action={setOppAlerts} label="WhatsApp alerts" />
        </label>
      </div>

      <div className="chips">
        {chip("all", "All matches")}
        {types.map((t) => chip(t, t))}
        {chip("saved", "Saved (" + savedN + ")")}
        {chip("applied", "Applied (" + appliedN + ")")}
        {hiddenCount > 0 && chip("hidden", "Hidden (" + hiddenCount + ")")}
        <span style={{ marginLeft: "auto" }} />
        <Link className={"fchip" + (sort === "match" ? " on" : "")} href={q("sort", "match")}>
          Best match
        </Link>
        <Link className={"fchip" + (sort === "deadline" ? " on" : "")} href={q("sort", "deadline")}>
          Closing soon
        </Link>
      </div>

      <div className="opps">{items.length ? items : <div className="empty">Nothing here yet. Noa keeps looking.</div>}</div>
      <p className="muted" style={{ fontSize: 13, marginTop: 12 }}>
        Matches use your talent, styles and city from Settings. Keep them up to date for better matches.
      </p>
    </>
  );
}
