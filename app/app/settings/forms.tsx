"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { Icon } from "@/components/Icon";
import { Submit } from "@/components/ui/Submit";
import { toast } from "@/components/ui/Toast";
import { shrink } from "@/components/ui/shrink";
import { STYLE_TAGS, TAX } from "@/lib/catalog";
import { ugx } from "@/lib/format";
import { changePassword, savePackages, savePhoto, saveProfile, saveSocials } from "../actions";

type Res = { ok: boolean; msg?: string } | null;

function useToastResult(r: Res) {
  useEffect(() => {
    if (r?.msg) toast(r.msg);
  }, [r]);
}

type P = { name: string; title: string; city: string; handle: string; category: string; sub: string; tags: string; momo: string; whatsapp: string };

export function ProfileForm({ p }: { p: P }) {
  const [state, action] = useActionState(saveProfile, null);
  useToastResult(state);
  const [cat, setCat] = useState(p.category);
  const [sub, setSub] = useState(p.sub);
  const [tags, setTags] = useState<string[]>(p.tags.split(",").map((x) => x.trim()).filter(Boolean));
  const toggleTag = (t: string) => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t]);
  return (
    <form className="box f" action={action}>
      <h2>Profile</h2>
      {state && !state.ok && <div className="err">{state.msg}</div>}
      <div className="row2">
        <div className="fld">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" defaultValue={p.name} required />
        </div>
        <div className="fld">
          <label htmlFor="title">What you do</label>
          <input id="title" name="title" defaultValue={p.title} required placeholder="e.g. Singer and guitarist" />
        </div>
      </div>
      <div className="row2">
        <div className="fld">
          <label htmlFor="city">City</label>
          <input id="city" name="city" defaultValue={p.city} required />
        </div>
        <div className="fld">
          <label htmlFor="handle">Web address</label>
          <input id="handle" name="handle" defaultValue={p.handle} required pattern="[a-z0-9\-]{3,30}" />
          <div className="h">noa.ug/your-address</div>
        </div>
      </div>
      <div className="row2">
        <div className="fld">
          <label htmlFor="category">Talent</label>
          <select
            id="category"
            name="category"
            value={cat}
            onChange={(e) => {
              setCat(e.target.value);
              setSub(Object.keys(TAX[e.target.value].subs)[0]);
              setTags([]);
            }}
          >
            {Object.entries(TAX).map(([k, v]) => (
              <option key={k} value={k}>
                {v.n}
              </option>
            ))}
          </select>
        </div>
        <div className="fld">
          <label htmlFor="sub">Speciality</label>
          <select id="sub" name="sub" value={sub} onChange={(e) => setSub(e.target.value)}>
            {Object.entries(TAX[cat].subs).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="fld">
        <label>Styles and level</label>
        <div className="chips" style={{ marginBottom: 0 }}>
          {STYLE_TAGS[cat].map((t) => (
            <button type="button" key={t} className={"fchip" + (tags.includes(t.toLowerCase()) ? " on" : "")} onClick={() => toggleTag(t.toLowerCase())}>
              {t}
            </button>
          ))}
        </div>
        <input type="hidden" name="tags" value={tags.join(",")} />
        <div className="h">Noa uses these to match you with opportunities.</div>
      </div>
      <div className="row2">
        <div className="fld">
          <label htmlFor="momo">Mobile money for payouts</label>
          <input id="momo" name="momo" defaultValue={p.momo} placeholder="MTN 0772 000 000" />
        </div>
        <div className="fld">
          <label htmlFor="whatsapp">WhatsApp number</label>
          <input id="whatsapp" name="whatsapp" defaultValue={p.whatsapp} placeholder="0772 000 000" />
          <div className="h">For opportunity alerts from Noa.</div>
        </div>
      </div>
      <div className="mact">
        <Submit>Save profile</Submit>
      </div>
    </form>
  );
}

export function PhotoForm({ photo, initials }: { photo: string | null; initials: string }) {
  const [pending, start] = useTransition();
  const run = (v: string | null) =>
    start(async () => {
      const r = await savePhoto(v);
      if (r.msg) toast(r.msg);
    });
  return (
    <div className="box">
      <h2>Profile photo</h2>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            background: photo ? `center/cover url(${photo})` : "var(--sun)",
            display: "grid",
            placeItems: "center",
            fontFamily: "var(--display)",
            fontWeight: 800,
            fontSize: 26,
          }}
        >
          {photo ? "" : initials}
        </div>
        <label className="ib" style={{ cursor: "pointer" }}>
          <Icon n="up" s={14} />
          {pending ? "Uploading…" : "Upload"}
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) run(await shrink(f, 500, 0.82));
            }}
          />
        </label>
        {photo && (
          <button type="button" className="ib" onClick={() => run(null)}>
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

export function PackagesForm({ initial, hint, suggestions }: { initial: { name: string; price: number }[]; hint: string; suggestions: [string, number][] }) {
  const [rows, setRows] = useState(initial);
  const [pending, start] = useTransition();
  return (
    <div className="box" id="packages">
      <h2>
        Packages and prices
        <button type="button" className="ib r" onClick={() => setRows([...rows, { name: "", price: 0 }])}>
          <Icon n="plus" s={14} />
          Add
        </button>
      </h2>
      <p className="muted" style={{ fontSize: 14, marginBottom: 10 }}>
        Shown under &quot;Work with me&quot; on your website. {hint}
      </p>
      {rows.map((r, i) => (
        <div className="pkrow" key={i}>
          <input aria-label="Package name" value={r.name} placeholder="Package" onChange={(e) => setRows(rows.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} />
          <input
            aria-label="Price in UGX"
            type="number"
            step={1000}
            min={0}
            value={r.price || ""}
            placeholder="UGX"
            onChange={(e) => setRows(rows.map((x, k) => (k === i ? { ...x, price: Number(e.target.value) } : x)))}
          />
          <button type="button" className="ib" aria-label="Remove" onClick={() => setRows(rows.filter((_, k) => k !== i))}>
            <Icon n="trash" s={14} />
          </button>
        </div>
      ))}
      {!rows.length && (
        <button type="button" className="ib" onClick={() => setRows(suggestions.map(([name, price]) => ({ name, price })))}>
          Start from Noa&apos;s suggested prices
        </button>
      )}
      <div className="mact">
        <button
          type="button"
          className="btn btn-cobalt btn-sm"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await savePackages(rows);
              if (r.msg) toast(r.msg);
            })
          }
        >
          Save packages
        </button>
      </div>
      {rows.some((r) => r.price > 0) && (
        <p className="muted" style={{ fontSize: 13 }}>
          From {ugx(Math.min(...rows.filter((r) => r.price > 0).map((r) => r.price)))}
        </p>
      )}
    </div>
  );
}

export function SocialsForm({ initial }: { initial: [string, number][] }) {
  const [rows, setRows] = useState<[string, number][]>(initial.length ? initial : [["TikTok", 0], ["Instagram", 0]]);
  const [pending, start] = useTransition();
  return (
    <div className="box">
      <h2>
        Socials
        <button type="button" className="ib r" onClick={() => setRows([...rows, ["", 0]])}>
          <Icon n="plus" s={14} />
          Add
        </button>
      </h2>
      {rows.map((r, i) => (
        <div className="pkrow" key={i}>
          <input aria-label="Platform" value={r[0]} placeholder="Platform" onChange={(e) => setRows(rows.map((x, k) => (k === i ? [e.target.value, x[1]] : x)))} />
          <input aria-label="Followers" type="number" min={0} value={r[1] || ""} placeholder="Followers" onChange={(e) => setRows(rows.map((x, k) => (k === i ? [x[0], Number(e.target.value)] : x)))} />
          <button type="button" className="ib" aria-label="Remove" onClick={() => setRows(rows.filter((_, k) => k !== i))}>
            <Icon n="trash" s={14} />
          </button>
        </div>
      ))}
      <div className="mact">
        <button
          type="button"
          className="btn btn-cobalt btn-sm"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await saveSocials(rows);
              if (r.msg) toast(r.msg);
            })
          }
        >
          Save socials
        </button>
      </div>
    </div>
  );
}

export function PasswordForm({ email }: { email: string }) {
  const [state, action] = useActionState(changePassword, null);
  useToastResult(state);
  return (
    <form className="box f" action={action}>
      <h2>Account</h2>
      <p className="muted" style={{ fontSize: 14 }}>
        Signed in as <b>{email}</b>
      </p>
      {state && !state.ok && <div className="err">{state.msg}</div>}
      <div className="row2">
        <div className="fld">
          <label htmlFor="current">Current password</label>
          <input id="current" name="current" type="password" autoComplete="current-password" required />
        </div>
        <div className="fld">
          <label htmlFor="next">New password</label>
          <input id="next" name="next" type="password" autoComplete="new-password" minLength={8} required />
        </div>
      </div>
      <div className="mact">
        <Submit className="btn btn-quiet btn-sm">Change password</Submit>
      </div>
    </form>
  );
}
