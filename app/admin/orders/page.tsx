import Link from "next/link";
import { Head } from "@/components/Head";
import { ActButton } from "@/components/ui/ActButton";
import { MerchMock } from "@/components/MerchMock";
import { db } from "@/lib/db";
import { ORDER_ST } from "@/lib/catalog";
import { ago, fmt } from "@/lib/format";
import { setOrderStatus } from "../actions";

export const metadata = { title: "Merch orders" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s = "open" } = await searchParams;
  const where = s === "open" ? { status: { gte: 0, lt: 3 } } : s === "done" ? { status: 3 } : s === "cancelled" ? { status: -1 } : {};
  const orders = await db.order.findMany({ where, include: { product: true, profile: { select: { name: true, handle: true, momo: true } } }, orderBy: { createdAt: "desc" }, take: 300 });
  const chip = (k: string, l: string) => (
    <Link key={k} className={"fchip" + (s === k ? " on" : "")} href={"?s=" + k}>
      {l}
    </Link>
  );
  return (
    <>
      <Head title="Merch orders" />
      <p className="muted lede2">Every order from every talent shop. Move orders along as the print partner prints and delivers. Talent see the status in their Merch tab.</p>
      <div className="chips">
        {chip("open", "Open")}
        {chip("done", "Delivered")}
        {chip("cancelled", "Cancelled")}
        {chip("all", "All")}
      </div>
      <div className="box">
        <div className="tbl">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Item</th>
                <th>Buyer</th>
                <th>Talent</th>
                <th className="r">Paid</th>
                <th className="r">Talent share</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="mono">
                    #{o.id.slice(-5).toUpperCase()}
                    <br />
                    <span className="muted" style={{ fontSize: 12 }}>
                      {ago(o.createdAt)}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <MerchMock p={o.product} size={44} />
                      <span>
                        {o.product.name}
                        <br />
                        <span className="muted" style={{ fontSize: 12 }}>
                          Size {o.size} · qty {o.qty}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td>
                    {o.buyerName}
                    <br />
                    <span className="muted" style={{ fontSize: 12 }}>
                      {o.buyerPhone} · {o.address}
                    </span>
                  </td>
                  <td>
                    <Link href={"/" + o.profile.handle} target="_blank">
                      {o.profile.name}
                    </Link>
                    <br />
                    <span className="muted" style={{ fontSize: 12 }}>
                      {o.profile.momo || "no payout number"}
                    </span>
                  </td>
                  <td className="r">{fmt(o.amount)}</td>
                  <td className="r">{fmt(o.share)}</td>
                  <td>{o.status < 0 ? <span className="chip c-bad">Cancelled</span> : <span className={"chip " + (o.status === 3 ? "c-good" : "c-info")}>{ORDER_ST[o.status]}</span>}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {o.status >= 0 && o.status < 3 && (
                      <ActButton className="ib ib-go" action={setOrderStatus.bind(null, o.id, o.status + 1)}>
                        Mark {ORDER_ST[o.status + 1].toLowerCase()}
                      </ActButton>
                    )}{" "}
                    {o.status >= 0 && o.status < 3 && (
                      <ActButton action={setOrderStatus.bind(null, o.id, -1)} confirm="Cancel this order?">
                        Cancel
                      </ActButton>
                    )}
                    {o.status === -1 && <ActButton action={setOrderStatus.bind(null, o.id, 0)}>Reopen</ActButton>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!orders.length && <div className="empty">No orders here.</div>}
        </div>
      </div>
    </>
  );
}
