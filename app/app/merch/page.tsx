import Link from "next/link";
import { Head } from "@/components/Head";
import { Icon } from "@/components/Icon";
import { MerchMock } from "@/components/MerchMock";
import { ActButton } from "@/components/ui/ActButton";
import { requireCreative } from "@/lib/auth";
import { db } from "@/lib/db";
import { CREATIVE_SHARE, ORDER_ST, PRODUCTS, shareOf, type ProductType } from "@/lib/catalog";
import { ago, fmt, ugx } from "@/lib/format";
import { deleteProduct, setProductLive } from "../actions";
import { StudioButton, type StudioProduct } from "./Studio";

export const metadata = { title: "Merch" };

export default async function MerchPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { profile } = await requireCreative();
  const { tab = "products" } = await searchParams;
  const [P, O] = await Promise.all([
    db.product.findMany({ where: { profileId: profile.id }, orderBy: { createdAt: "asc" } }),
    db.order.findMany({ where: { profileId: profile.id }, include: { product: true }, orderBy: { createdAt: "desc" } }),
  ]);
  const valid = O.filter((o) => o.status >= 0);
  const earned = valid.reduce((a, o) => a + o.share, 0);
  const sold = valid.reduce((a, o) => a + o.qty, 0);
  const soldBy = new Map<string, number>();
  valid.forEach((o) => soldBy.set(o.productId, (soldBy.get(o.productId) ?? 0) + o.qty));
  const defaults = { text: profile.firstName.toUpperCase() + "\n" + (profile.kind === "ATHLETE" ? "#11" : "LIVE") };
  const t = (k: string, l: string) => (
    <Link key={k} className={"fchip" + (tab === k ? " on" : "")} href={"?tab=" + k}>
      {l}
    </Link>
  );

  return (
    <>
      <Head title="Merch">
        <Link className="btn btn-quiet btn-sm" href={"/" + profile.handle + "#s-shop"} target="_blank">
          <Icon n="eye" s={16} />
          View shop
        </Link>
        <StudioButton className="btn btn-cobalt btn-sm" defaults={defaults}>
          <Icon n="plus" s={16} />
          New product
        </StudioButton>
      </Head>

      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="kpi hl">
          <span className="l">Earned from merch</span>
          <span className="v">{fmt(earned)}</span>
          <span className="s">UGX, paid to {profile.momo || "your mobile money"}</span>
        </div>
        <div className="kpi">
          <span className="l">Items sold</span>
          <span className="v">{sold}</span>
        </div>
        <div className="kpi">
          <span className="l">Open orders</span>
          <span className="v">{valid.filter((o) => o.status < 3).length}</span>
          <span className="s">being printed or delivered</span>
        </div>
        <div className="kpi">
          <span className="l">Live products</span>
          <span className="v">{P.filter((p) => p.live).length}</span>
          <span className="s">of {P.length}</span>
        </div>
      </div>

      <div className="chips">
        {t("products", "Products")}
        {t("orders", "Orders (" + O.length + ")")}
        {t("how", "How it works")}
      </div>

      {tab === "products" && (
        <div className="prods">
          {P.map((p) => {
            const sp: StudioProduct = {
              id: p.id,
              type: p.type as ProductType,
              name: p.name,
              text: p.text,
              font: p.font as StudioProduct["font"],
              color: p.color,
              ink: p.ink,
              logo: p.logo,
              price: p.price,
              live: p.live,
            };
            return (
              <div className="prod2" key={p.id}>
                <div className="pm" style={{ background: "var(--sunk)" }}>
                  <MerchMock p={p} size={170} />
                </div>
                <div className="pb">
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
                    <b>{p.name}</b>
                    {p.live ? <span className="chip c-good">Live</span> : <span className="chip c-warn">Draft</span>}
                  </div>
                  <div className="pr2" style={{ display: "flex", gap: 12, flexWrap: "wrap", fontSize: 14 }}>
                    <span>
                      Price <b>{ugx(p.price)}</b>
                    </span>
                    <span>
                      You get <b style={{ color: "var(--good)" }}>{ugx(shareOf(p.type, p.price))}</b>
                    </span>
                    <span>
                      Sold <b>{soldBy.get(p.id) ?? 0}</b>
                    </span>
                  </div>
                  <div className="acts" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <StudioButton className="ib" product={sp} defaults={defaults}>
                      Edit design
                    </StudioButton>
                    <ActButton action={setProductLive.bind(null, p.id, !p.live)}>{p.live ? "Unpublish" : "Publish"}</ActButton>
                    <ActButton action={deleteProduct.bind(null, p.id)} confirm={"Delete " + p.name + "?"} label="Delete product">
                      <Icon n="trash" s={14} />
                    </ActButton>
                  </div>
                </div>
              </div>
            );
          })}
          <StudioButton className="prod2 addp" defaults={defaults}>
            <span style={{ display: "grid", placeItems: "center", gap: 6, padding: 40, width: "100%" }}>
              <Icon n="plus" s={28} />
              <b>Design a new product</b>
              <span className="muted">Tee, hoodie or cap</span>
            </span>
          </StudioButton>
        </div>
      )}

      {tab === "orders" && (
        <div className="box">
          {O.length ? (
            <div className="tbl">
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Buyer</th>
                    <th>Item</th>
                    <th className="r">Paid (UGX)</th>
                    <th className="r">Your share</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {O.map((o) => (
                    <tr key={o.id}>
                      <td className="mono">
                        #{o.id.slice(-5).toUpperCase()}
                        <br />
                        <span className="muted" style={{ fontSize: 12 }}>
                          {ago(o.createdAt)}
                        </span>
                      </td>
                      <td>{o.buyerName}</td>
                      <td>
                        {o.product.name}
                        <br />
                        <span className="muted" style={{ fontSize: 12 }}>
                          Size {o.size} · qty {o.qty}
                        </span>
                      </td>
                      <td className="r">{fmt(o.amount)}</td>
                      <td className="r" style={{ color: "var(--good)", fontWeight: 700 }}>
                        {fmt(o.share)}
                      </td>
                      <td>
                        {o.status < 0 ? (
                          <span className="chip c-bad">Cancelled</span>
                        ) : (
                          <>
                            <div className="ost">
                              {ORDER_ST.map((s, i) => (
                                <i key={s} className={i <= o.status ? "on" : ""} title={s} />
                              ))}
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 600 }}>{ORDER_ST[o.status]}</span>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty">No orders yet. Publish a product and share your shop link.</div>
          )}
          <p className="muted" style={{ fontSize: 13, marginTop: 10 }}>
            Noa&apos;s print partner prints, packs and delivers each order. You never touch stock.
          </p>
        </div>
      )}

      {tab === "how" && (
        <>
          <div className="grid g3">
            {[
              ["1 · Design", "Pick a product, add your name, slogan or logo, choose colours. See it live."],
              ["2 · Publish", "It appears in the shop on your website. Share the link in your bio."],
              ["3 · Get paid", "Fans pay by mobile money. The partner prints and delivers. Your share goes straight to your number."],
            ].map(([h, b]) => (
              <div className="box" key={h}>
                <h2>{h}</h2>
                <p className="muted">{b}</p>
              </div>
            ))}
          </div>
          <div className="box" style={{ marginTop: 14 }}>
            <h2>How the money splits on a {ugx(PRODUCTS.tee.sug)} tee</h2>
            {(
              [
                ["Print, blank and delivery", PRODUCTS.tee.base, "var(--muted)"],
                ["You", shareOf("tee", PRODUCTS.tee.sug), "var(--good)"],
                ["Noa", PRODUCTS.tee.sug - PRODUCTS.tee.base - shareOf("tee", PRODUCTS.tee.sug), "var(--cobalt)"],
              ] as [string, number, string][]
            ).map(([l, v, c]) => (
              <div className="hbar" key={l}>
                <span>{l}</span>
                <div className="t">
                  <i style={{ width: (v / PRODUCTS.tee.sug) * 100 + "%", background: c }} />
                </div>
                <span>{fmt(v)}</span>
              </div>
            ))}
            <p className="muted" style={{ fontSize: 13 }}>
              You keep {CREATIVE_SHARE * 100}% of everything above the base cost.
            </p>
          </div>
        </>
      )}
    </>
  );
}
