"use client";

import { useActionState, useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Submit } from "@/components/ui/Submit";
import { toast } from "@/components/ui/Toast";
import { shrink } from "@/components/ui/shrink";
import { AD_AUDIENCES, AD_PLACEMENTS, AD_RATES, AD_STATUSES } from "@/lib/catalog";
import { fmt } from "@/lib/format";
import { saveAd } from "../actions";

export type AdInput = { id?: string; advertiser: string; title: string; sub: string; placement: string; audience: string; status: string; cta: string; url: string; image: string; rate: number };
const blank: AdInput = { advertiser: "", title: "", sub: "", placement: "Banner", audience: "All", status: "Live", cta: "Learn more", url: "", image: "", rate: 0 };

export function AdFormButton({ initial, className, children }: { initial?: AdInput; className: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && <AdForm initial={initial ?? blank} onClose={() => setOpen(false)} />}
    </>
  );
}

function AdForm({ initial, onClose }: { initial: AdInput; onClose: () => void }) {
  const [state, action] = useActionState(saveAd, null);
  const [image, setImage] = useState(initial.image);
  const [placement, setPlacement] = useState(initial.placement);
  useEffect(() => {
    if (state?.ok) {
      toast(state.msg ?? "Saved");
      onClose();
    }
  }, [state, onClose]);
  return (
    <Modal title={initial.id ? "Edit campaign" : "New campaign"} onClose={onClose}>
      <form className="f" action={action}>
        {state && !state.ok && <div className="err">{state.msg}</div>}
        {initial.id && <input type="hidden" name="id" value={initial.id} />}
        <div className="fld">
          <label htmlFor="a-adv">Advertiser</label>
          <input id="a-adv" name="advertiser" required defaultValue={initial.advertiser} placeholder="e.g. Kampala Music Hub" />
        </div>
        <div className="fld">
          <label htmlFor="a-title">Headline</label>
          <input id="a-title" name="title" required maxLength={70} defaultValue={initial.title} />
        </div>
        <div className="fld">
          <label htmlFor="a-sub">Line under it</label>
          <input id="a-sub" name="sub" maxLength={100} defaultValue={initial.sub} />
        </div>
        <div className="row2">
          <div className="fld">
            <label htmlFor="a-pl">Placement</label>
            <select id="a-pl" name="placement" value={placement} onChange={(e) => setPlacement(e.target.value)}>
              {AD_PLACEMENTS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <div className="h">Banner shows on Today, Feed in Opportunities.</div>
          </div>
          <div className="fld">
            <label htmlFor="a-aud">Audience</label>
            <select id="a-aud" name="audience" defaultValue={initial.audience}>
              {AD_AUDIENCES.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="row2">
          <div className="fld">
            <label htmlFor="a-cta">Button text</label>
            <input id="a-cta" name="cta" required defaultValue={initial.cta} />
          </div>
          <div className="fld">
            <label htmlFor="a-url">Link</label>
            <input id="a-url" name="url" type="url" defaultValue={initial.url} placeholder="https://" />
          </div>
        </div>
        <div className="row2">
          <div className="fld">
            <label htmlFor="a-rate">Weekly rate (UGX)</label>
            <input id="a-rate" name="rate" type="number" step={1000} min={0} defaultValue={initial.rate || ""} placeholder={fmt(AD_RATES[placement] ?? 0)} />
          </div>
          <div className="fld">
            <label htmlFor="a-st">Status</label>
            <select id="a-st" name="status" defaultValue={initial.status}>
              {AD_STATUSES.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="fld">
          <label htmlFor="a-img">Image (optional)</label>
          <input
            id="a-img"
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setImage(await shrink(f, 800, 0.8));
            }}
          />
          <input type="hidden" name="image" value={image} />
          {image && (
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" style={{ height: 60, borderRadius: 8 }} />
              <button type="button" className="ib" onClick={() => setImage("")}>
                Remove
              </button>
            </div>
          )}
        </div>
        <div className="mact">
          <button type="button" className="btn btn-quiet" onClick={onClose}>
            Cancel
          </button>
          <Submit>Save campaign</Submit>
        </div>
      </form>
    </Modal>
  );
}
