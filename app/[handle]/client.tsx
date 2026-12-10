"use client";

import { useActionState, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { MerchMock, type MockProduct } from "@/components/MerchMock";
import { PRODUCTS, type ProductType } from "@/lib/catalog";
import { ugx } from "@/lib/format";
import { placeOrder, submitEnquiry } from "./actions";

export function BookingForm({ handle, ath }: { handle: string; ath: boolean }) {
  const [state, action, pending] = useActionState(submitEnquiry.bind(null, handle), null);
  if (state?.ok) return <p className="s-note" style={{ fontSize: 17 }}>{state.msg}</p>;
  return (
    <form className="s-form" action={action}>
      {state && !state.ok && <p style={{ color: "var(--sac)", fontWeight: 700 }}>{state.msg}</p>}
      <label>
        Your name or company
        <input name="fromName" required minLength={2} />
      </label>
      <label>
        Phone or WhatsApp
        <input name="contact" required inputMode="tel" placeholder="0772 000 000" />
      </label>
      <label>
        What do you need?
        <input name="what" required placeholder={ath ? "e.g. School clinic for 30 kids" : "e.g. Acoustic set for a wedding"} />
      </label>
      <div className="s-two">
        <label>
          Date
          <input name="eventDate" type="date" />
        </label>
        <label>
          Budget (UGX)
          <input name="budget" type="number" step={1000} min={0} />
        </label>
      </div>
      <label>
        Message
        <textarea name="message" rows={3} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" style={{ position: "absolute", left: -9999 }} aria-hidden="true" />
      <button className="s-btn" disabled={pending}>
        {pending ? "Sending…" : "Send request"}
      </button>
      <p className="s-note">Managed by Noa · replies usually within the hour</p>
    </form>
  );
}

export function BuyButton({ p }: { p: MockProduct & { id: string; name: string; price: number } }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(placeOrder.bind(null, p.id), null);
  const [qty, setQty] = useState(1);
  const sizes = PRODUCTS[p.type as ProductType]?.sizes ?? ["One size"];
  return (
    <>
      <button type="button" className="s-btn small" onClick={() => setOpen(true)}>
        Buy
      </button>
      {open && (
        <Modal title={p.name} onClose={() => setOpen(false)}>
          {state?.ok ? (
            <div className="f">
              <div className="okmsg">{state.msg}</div>
              <button type="button" className="btn btn-cobalt" onClick={() => setOpen(false)}>
                Done
              </button>
            </div>
          ) : (
            <form className="f" action={action}>
              <div style={{ display: "grid", placeItems: "center", background: "var(--sunk)", borderRadius: 18 }}>
                <MerchMock p={p} size={200} />
              </div>
              {state && !state.ok && <div className="err">{state.msg}</div>}
              <div className="row2">
                <div className="fld">
                  <label htmlFor="size">Size</label>
                  <select id="size" name="size" defaultValue={sizes[Math.min(1, sizes.length - 1)]}>
                    {sizes.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="fld">
                  <label htmlFor="qty">Quantity</label>
                  <input id="qty" name="qty" type="number" min={1} max={10} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(10, Number(e.target.value) || 1)))} />
                </div>
              </div>
              <div className="fld">
                <label htmlFor="buyerName">Your name</label>
                <input id="buyerName" name="buyerName" required />
              </div>
              <div className="fld">
                <label htmlFor="buyerPhone">Mobile money number</label>
                <input id="buyerPhone" name="buyerPhone" required inputMode="tel" placeholder="MTN or Airtel" />
              </div>
              <div className="fld">
                <label htmlFor="address">Delivery area and directions</label>
                <input id="address" name="address" required placeholder="e.g. Ntinda, near the stage" />
              </div>
              <p className="muted" style={{ fontSize: 13 }}>
                Mobile money checkout isn&apos;t switched on yet: your order is recorded and the Noa team calls you to confirm payment before printing.
              </p>
              <div className="mact">
                <button className="btn btn-cobalt" disabled={pending}>
                  {pending ? "Placing order…" : "Order · " + ugx(p.price * qty)}
                </button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </>
  );
}
