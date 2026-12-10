"use client";

import { useActionState, useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Submit } from "@/components/ui/Submit";
import { toast } from "@/components/ui/Toast";
import { OPP_TYPES, TAX } from "@/lib/catalog";
import { saveOpportunity } from "../actions";

export type OppInput = {
  id?: string;
  title: string;
  org: string;
  type: string;
  tags: string;
  location: string;
  deadline: string;
  pay: string;
  source: string;
  url: string;
  details: string;
  status: string;
  sponsored: boolean;
};

const blank: OppInput = { title: "", org: "", type: "Gig", tags: "", location: "Kampala", deadline: "", pay: "", source: "", url: "", details: "", status: "PUBLISHED", sponsored: false };

export function OppFormButton({ initial, className, children }: { initial?: OppInput; className: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && <OppForm initial={initial ?? blank} onClose={() => setOpen(false)} />}
    </>
  );
}

function OppForm({ initial, onClose }: { initial: OppInput; onClose: () => void }) {
  const [state, action] = useActionState(saveOpportunity, null);
  const [tags, setTags] = useState(initial.tags);
  useEffect(() => {
    if (state?.ok) {
      toast(state.msg ?? "Saved");
      onClose();
    }
  }, [state, onClose]);
  const addTag = (t: string) => {
    const list = tags.split(",").map((x) => x.trim()).filter(Boolean);
    if (!list.includes(t)) setTags([...list, t].join(", "));
  };
  return (
    <Modal title={initial.id ? "Edit opportunity" : "New opportunity"} onClose={onClose} wide>
      <form className="f" action={action}>
        {state && !state.ok && <div className="err">{state.msg}</div>}
        {initial.id && <input type="hidden" name="id" value={initial.id} />}
        <div className="fld">
          <label htmlFor="o-title">Title</label>
          <input id="o-title" name="title" defaultValue={initial.title} required placeholder="e.g. Vocalists for a New Year's Eve hotel gala" />
        </div>
        <div className="row2">
          <div className="fld">
            <label htmlFor="o-org">Offered by</label>
            <input id="o-org" name="org" defaultValue={initial.org} required placeholder="e.g. Lakeside hotel, Entebbe" />
          </div>
          <div className="fld">
            <label htmlFor="o-type">Type</label>
            <select id="o-type" name="type" defaultValue={initial.type}>
              {OPP_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="row2">
          <div className="fld">
            <label htmlFor="o-pay">Pay</label>
            <input id="o-pay" name="pay" defaultValue={initial.pay} required placeholder="e.g. UGX 600,000" />
          </div>
          <div className="fld">
            <label htmlFor="o-dl">Closes on</label>
            <input id="o-dl" name="deadline" type="date" defaultValue={initial.deadline} required />
          </div>
        </div>
        <div className="row2">
          <div className="fld">
            <label htmlFor="o-loc">Location</label>
            <input id="o-loc" name="location" defaultValue={initial.location} required />
            <div className="h">Use &quot;Online&quot; or &quot;Uganda&quot; for anywhere.</div>
          </div>
          <div className="fld">
            <label htmlFor="o-src">Found on</label>
            <input id="o-src" name="source" defaultValue={initial.source} placeholder="e.g. Facebook page" />
          </div>
        </div>
        <div className="fld">
          <label htmlFor="o-tags">Who is it for? (matching tags)</label>
          <input id="o-tags" name="tags" value={tags} onChange={(e) => setTags(e.target.value)} required placeholder="music, vocalist, gospel" />
          <div className="h">Must include a category (music, dance, comedy, sport). Add specialities and styles to sharpen the match.</div>
          <div className="chips" style={{ marginTop: 8, marginBottom: 0 }}>
            {Object.entries(TAX).flatMap(([k, v]) => [
              <button type="button" key={k} className="fchip" style={{ fontWeight: 800 }} onClick={() => addTag(k)}>
                + {k}
              </button>,
              ...Object.keys(v.subs).map((s) => (
                <button type="button" key={k + s} className="fchip" onClick={() => addTag(s)}>
                  + {s}
                </button>
              )),
            ])}
          </div>
        </div>
        <div className="fld">
          <label htmlFor="o-url">Source link (optional)</label>
          <input id="o-url" name="url" type="url" defaultValue={initial.url} placeholder="https://" />
        </div>
        <div className="fld">
          <label htmlFor="o-details">Details (optional)</label>
          <textarea id="o-details" name="details" rows={3} defaultValue={initial.details} />
        </div>
        <div className="row2">
          <div className="fld">
            <label htmlFor="o-status">Status</label>
            <select id="o-status" name="status" defaultValue={initial.status}>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
          <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 700, fontSize: 14, marginTop: 24 }}>
            <input type="checkbox" name="sponsored" defaultChecked={initial.sponsored} />
            Paid placement (shows a Sponsored label)
          </label>
        </div>
        <div className="mact">
          <button type="button" className="btn btn-quiet" onClick={onClose}>
            Cancel
          </button>
          <Submit>Save opportunity</Submit>
        </div>
      </form>
    </Modal>
  );
}
