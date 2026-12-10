"use client";

import { useState, useTransition } from "react";
import { MerchMock } from "@/components/MerchMock";
import { Icon } from "@/components/Icon";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/components/ui/Toast";
import { shrink } from "@/components/ui/shrink";
import { MERCH_COLORS, MERCH_INKS, PRODUCTS, shareOf, type ProductType } from "@/lib/catalog";
import { ugx } from "@/lib/format";
import { saveProduct } from "../actions";

export type StudioProduct = {
  id?: string;
  type: ProductType;
  name: string;
  text: string;
  font: "display" | "script" | "mono";
  color: string;
  ink: string;
  logo: string | null;
  price: number;
  live: boolean;
};

export function StudioButton({ product, defaults, className, children }: { product?: StudioProduct; defaults: { text: string }; className: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && <Studio initial={product ?? { type: "tee", name: "", text: defaults.text, font: "display", color: "#111527", ink: "#FFC22E", logo: null, price: 45000, live: false }} onClose={() => setOpen(false)} />}
    </>
  );
}

function Studio({ initial, onClose }: { initial: StudioProduct; onClose: () => void }) {
  const [p, setP] = useState<StudioProduct>(initial);
  const [pending, start] = useTransition();
  const base = PRODUCTS[p.type].base;
  const set = (x: Partial<StudioProduct>) => setP({ ...p, ...x });

  const save = (live: boolean) =>
    start(async () => {
      const r = await saveProduct({ ...p, name: p.name.trim() || PRODUCTS[p.type].n, live });
      toast(r.msg ?? "Saved");
      if (r.ok) onClose();
    });

  return (
    <Modal title={initial.id ? "Edit design" : "Design a product"} onClose={onClose} wide>
      <div className="studio">
        <div className="st-pv">
          <MerchMock p={p} size={280} />
        </div>
        <div className="st-ed f">
          <div className="fld">
            <label>Product</label>
            <div className="ptype">
              {(Object.keys(PRODUCTS) as ProductType[]).map((k) => (
                <button type="button" key={k} className={p.type === k ? "on" : ""} onClick={() => set({ type: k, price: PRODUCTS[k].sug })}>
                  <MerchMock p={{ type: k, color: "#C9CDDA", ink: "#111527", text: "", font: "display" }} size={44} />
                  <span>{PRODUCTS[k].n}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="fld">
            <label htmlFor="stx">Text on it</label>
            <textarea id="stx" rows={2} maxLength={80} value={p.text} onChange={(e) => set({ text: e.target.value })} />
            <div className="h">Up to 3 short lines. Or upload a logo instead.</div>
          </div>
          <div className="row2">
            <div className="fld">
              <label htmlFor="stf">Lettering</label>
              <select id="stf" value={p.font} onChange={(e) => set({ font: e.target.value as StudioProduct["font"] })}>
                <option value="display">Bold</option>
                <option value="script">Classic</option>
                <option value="mono">Typewriter</option>
              </select>
            </div>
            <div className="fld">
              <label htmlFor="stl">Logo (optional)</label>
              <input
                id="stl"
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) set({ logo: await shrink(f, 400, 0.85) });
                }}
              />
              {p.logo && (
                <button type="button" className="ib" style={{ marginTop: 6 }} onClick={() => set({ logo: null })}>
                  Remove logo
                </button>
              )}
            </div>
          </div>
          <Swatches label="Product colour" list={MERCH_COLORS} value={p.color} onPick={(c) => set({ color: c })} />
          <Swatches label="Print colour" list={MERCH_INKS} value={p.ink} onPick={(c) => set({ ink: c })} />
          <div className="row2">
            <div className="fld">
              <label htmlFor="stn">Product name</label>
              <input id="stn" maxLength={60} value={p.name} placeholder="e.g. Moves Only cap" onChange={(e) => set({ name: e.target.value })} />
            </div>
            <div className="fld">
              <label htmlFor="stp">Price (UGX)</label>
              <input id="stp" type="number" step={1000} min={1000} value={p.price} onChange={(e) => set({ price: Number(e.target.value) || 0 })} />
            </div>
          </div>
          <div className="sharebox">
            <span>
              Base cost <b>{ugx(base)}</b>
            </span>
            <span>
              You get <b style={{ color: "var(--good)" }}>{ugx(shareOf(p.type, p.price))}</b> per sale
            </span>
            {p.price <= base && <span style={{ color: "var(--bad)", fontWeight: 700 }}>Price is below the base cost</span>}
          </div>
          <div className="mact">
            <button type="button" className="btn btn-quiet" disabled={pending} onClick={() => save(false)}>
              Save draft
            </button>
            <button type="button" className="btn btn-cobalt" disabled={pending} onClick={() => save(true)}>
              <Icon n="up" s={16} />
              Publish to my shop
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Swatches({ label, list, value, onPick }: { label: string; list: string[]; value: string; onPick: (c: string) => void }) {
  return (
    <div className="fld">
      <label>{label}</label>
      <div className="sw">
        {list.map((c) => (
          <button type="button" key={c} style={{ background: c }} className={value === c ? "on" : ""} aria-label={label + " " + c} aria-pressed={value === c} onClick={() => onPick(c)} />
        ))}
      </div>
    </div>
  );
}
