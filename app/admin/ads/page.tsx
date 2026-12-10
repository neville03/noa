import { Head } from "@/components/Head";
import { Icon } from "@/components/Icon";
import { ActButton } from "@/components/ui/ActButton";
import { db } from "@/lib/db";
import { AD_RATES } from "@/lib/catalog";
import { fmt, short } from "@/lib/format";
import { deleteAd, setAdStatus } from "../actions";
import { AdFormButton } from "./AdForm";

export const metadata = { title: "Advertising" };

export default async function AdsPage() {
  const A = await db.ad.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }] });
  const live = A.filter((a) => a.status === "Live");
  const imp = A.reduce((x, a) => x + a.impressions, 0);
  const clk = A.reduce((x, a) => x + a.clicks, 0);
  return (
    <>
      <Head title="Advertising">
        <AdFormButton className="btn btn-cobalt btn-sm">
          <Icon n="plus" s={16} />
          New campaign
        </AdFormButton>
      </Head>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="kpi hl">
          <span className="l">Ad revenue / month</span>
          <span className="v">{fmt(live.reduce((x, a) => x + a.rate * 4, 0))}</span>
          <span className="s">UGX, live campaigns at weekly rate × 4</span>
        </div>
        <div className="kpi">
          <span className="l">Live campaigns</span>
          <span className="v">{live.length}</span>
          <span className="s">{A.filter((a) => a.status === "In review").length} waiting for review</span>
        </div>
        <div className="kpi">
          <span className="l">Impressions</span>
          <span className="v">{short(imp)}</span>
        </div>
        <div className="kpi">
          <span className="l">Click rate</span>
          <span className="v">{imp ? ((clk / imp) * 100).toFixed(1) : 0}%</span>
          <span className="s">{fmt(clk)} clicks</span>
        </div>
      </div>
      <div className="grid g2" style={{ gridTemplateColumns: "minmax(0,1.7fr) minmax(0,1fr)" }}>
        <div className="box">
          <h2>Campaigns</h2>
          <div className="tbl">
            <table>
              <thead>
                <tr>
                  <th>Advertiser</th>
                  <th>Placement</th>
                  <th>Status</th>
                  <th className="r">Impr.</th>
                  <th className="r">CTR</th>
                  <th className="r">Rate</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {A.map((a) => (
                  <tr key={a.id}>
                    <td>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {a.image && <img className="cthumb" src={a.image} alt="" />}
                      <b>{a.advertiser}</b>
                      <br />
                      <span className="muted" style={{ fontSize: 12 }}>
                        {a.title}
                      </span>
                    </td>
                    <td>
                      {a.placement}
                      <br />
                      <span className="muted" style={{ fontSize: 12 }}>
                        {a.audience}
                      </span>
                    </td>
                    <td>
                      <span className={"chip " + (a.status === "Live" ? "c-good" : a.status === "In review" ? "c-warn" : "c-info")}>{a.status}</span>
                    </td>
                    <td className="r">{fmt(a.impressions)}</td>
                    <td className="r">{a.impressions ? ((a.clicks / a.impressions) * 100).toFixed(1) + "%" : "–"}</td>
                    <td className="r">{fmt(a.rate)}</td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      {a.status !== "Live" ? (
                        <ActButton className="ib ib-go" action={setAdStatus.bind(null, a.id, "Live")}>
                          {a.status === "In review" ? "Approve" : "Go live"}
                        </ActButton>
                      ) : (
                        <ActButton action={setAdStatus.bind(null, a.id, "Ended")}>End</ActButton>
                      )}{" "}
                      <AdFormButton
                        className="ib"
                        initial={{ id: a.id, advertiser: a.advertiser, title: a.title, sub: a.sub, placement: a.placement, audience: a.audience, status: a.status, cta: a.cta, url: a.url, image: a.image ?? "", rate: a.rate }}
                      >
                        Edit
                      </AdFormButton>{" "}
                      <ActButton action={deleteAd.bind(null, a.id)} confirm={"Delete the " + a.advertiser + " campaign?"} label="Delete">
                        <Icon n="trash" s={14} />
                      </ActButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!A.length && <div className="empty">No campaigns yet.</div>}
          </div>
        </div>
        <div className="box">
          <h2>Rate card</h2>
          {Object.entries({ "Banner on Today": AD_RATES.Banner, "Sponsored card in Opportunities": AD_RATES.Feed, "Classified": AD_RATES.Classified }).map(([l, v]) => (
            <div className="pkg" key={l}>
              <span>{l}</span>
              <b>{fmt(v)} / week</b>
            </div>
          ))}
          <p className="muted" style={{ fontSize: 13, marginTop: 10 }}>
            Ads are targeted by audience (performers or athletes). Every ad shows a Sponsored label.
          </p>
        </div>
      </div>
    </>
  );
}
