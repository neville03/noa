"use client";

import { useEffect, useState, useTransition } from "react";
import { SiteView, type SiteData } from "@/components/SiteView";
import { Icon } from "@/components/Icon";
import { toast } from "@/components/ui/Toast";
import { shrink } from "@/components/ui/shrink";
import { SECTIONS, THEMES, type SectionKey } from "@/lib/catalog";
import { addGalleryPhotos, editGallery, saveSiteText, setHighlights, setPublished, setTestimonials, setTheme, toggleSection } from "../actions";

type Res = { ok: boolean; msg?: string };

export function WebsiteEditor({ initial, published }: { initial: SiteData; published: boolean }) {
  const [d, setD] = useState(initial);
  const [pending, start] = useTransition();
  // Server data wins whenever the page re-renders after an action.
  useEffect(() => setD(initial), [initial]);

  const run = (fn: () => Promise<Res>) =>
    start(async () => {
      const r = await fn();
      if (r.msg) toast(r.msg);
    });

  const [hl, setHl] = useState<[string, string][]>(initial.highlights);
  const [tm, setTm] = useState<[string, string][]>(initial.testimonials);
  useEffect(() => setHl(initial.highlights), [initial.highlights]);
  useEffect(() => setTm(initial.testimonials), [initial.testimonials]);

  const preview = { ...d, highlights: hl, testimonials: tm };

  return (
    <div className="wb">
      <div className="wb-ed">
        <div className="box">
          <h2>
            Site status
            <span className="r" style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 600, fontSize: 14 }}>
              {published ? "Live for everyone" : "Hidden"}
              <button
                type="button"
                className={"tg" + (published ? " on" : "")}
                role="switch"
                aria-checked={published}
                aria-label="Site is live"
                disabled={pending}
                onClick={() => run(() => setPublished(!published))}
              />
            </span>
          </h2>
        </div>

        <div className="box">
          <h2>Look</h2>
          <div className="themes">
            {Object.entries(THEMES).map(([k, t]) => (
              <button
                key={k}
                type="button"
                className={"th" + (d.theme === k ? " on" : "")}
                style={{ background: t.bg, color: t.fg }}
                onClick={() => {
                  setD({ ...d, theme: k });
                  run(() => setTheme(k));
                }}
              >
                <i style={{ background: t.ac }} />
                {t.n}
              </button>
            ))}
          </div>
        </div>

        <div className="box">
          <h2>Headline and story</h2>
          <div className="f">
            <div className="fld">
              <label htmlFor="sh">Headline</label>
              <input id="sh" maxLength={90} value={d.headline} onChange={(e) => setD({ ...d, headline: e.target.value })} placeholder="e.g. Afro-acoustic songs for weddings, events and brands." />
            </div>
            <div className="fld">
              <label htmlFor="ss">Your story</label>
              <textarea id="ss" rows={7} value={d.story} onChange={(e) => setD({ ...d, story: e.target.value })} />
              <div className="h">Write it like you&apos;d tell it. Leave an empty line between paragraphs.</div>
            </div>
            <div className="acts" style={{ display: "flex", gap: 8 }}>
              <button type="button" className="ib ib-go" disabled={pending} onClick={() => run(() => saveSiteText(d.headline, d.story))}>
                Save
              </button>
            </div>
          </div>
        </div>

        <div className="box">
          <h2>
            Best photos
            <label className="ib r" style={{ cursor: "pointer" }}>
              <Icon n="up" s={14} />
              Upload
              <input
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={async (e) => {
                  const files = Array.from(e.target.files ?? []).slice(0, 6);
                  e.target.value = "";
                  if (!files.length) return;
                  toast("Uploading…");
                  try {
                    const urls = await Promise.all(files.map((f) => shrink(f, 1200, 0.78)));
                    run(() => addGalleryPhotos(urls));
                  } catch {
                    toast("That file couldn't be read as a photo");
                  }
                }}
              />
            </label>
          </h2>
          <div className="gm">
            {d.gallery.map((g, i) => (
              <div className={"gmi" + (i === 0 ? " cov" : "")} key={i + g.src.slice(-20)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.src} alt={g.cap || "Photo " + (i + 1)} />
                <div className="gma">
                  {i ? (
                    <button type="button" onClick={() => run(() => editGallery("cover", i))}>
                      Set as cover
                    </button>
                  ) : (
                    <span>★ Cover</span>
                  )}
                  <button type="button" aria-label="Remove photo" onClick={() => run(() => editGallery("del", i))}>
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
          {!d.gallery.length && <div className="empty">Upload 3 to 8 of your best photos. The first one is your cover.</div>}
        </div>

        <div className="box">
          <h2>Sections</h2>
          {SECTIONS(d.kind).map(([k, l]) => {
            const on = !!d.sections[k];
            return (
              <div className="secrow" key={k}>
                <span>{l}</span>
                <button
                  type="button"
                  className={"tg" + (on ? " on" : "")}
                  role="switch"
                  aria-checked={on}
                  aria-label={l}
                  onClick={() => {
                    setD({ ...d, sections: { ...d.sections, [k]: !on } });
                    run(() => toggleSection(k as SectionKey, !on));
                  }}
                />
              </div>
            );
          })}
          <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
            Prices for &quot;Work with me&quot; come from your packages in Settings.
          </p>
        </div>

        <PairList
          title="Highlights"
          a="Year"
          b="What happened"
          rows={hl}
          setRows={setHl}
          aWidth={90}
          onSave={() => run(() => setHighlights(hl))}
          pending={pending}
        />
        <PairList title="Testimonials" a="Quote" b="Who said it" rows={tm} setRows={setTm} onSave={() => run(() => setTestimonials(tm))} pending={pending} />
      </div>

      <div className="wb-pv">
        <div className="browserf2">
          <div className="bar2">
            <i />
            <i />
            <i />
            <span className="mono">noa.ug/{d.handle}</span>
          </div>
          <div className="pvscale">
            <SiteView d={preview} live={false} />
          </div>
        </div>
      </div>
    </div>
  );
}

function PairList({
  title,
  a,
  b,
  rows,
  setRows,
  onSave,
  pending,
  aWidth,
}: {
  title: string;
  a: string;
  b: string;
  rows: [string, string][];
  setRows: (r: [string, string][]) => void;
  onSave: () => void;
  pending: boolean;
  aWidth?: number;
}) {
  const set = (i: number, j: 0 | 1, v: string) => setRows(rows.map((r, k) => (k === i ? ((j ? [r[0], v] : [v, r[1]]) as [string, string]) : r)));
  return (
    <div className="box">
      <h2>
        {title}
        <button type="button" className="ib r" onClick={() => setRows([...rows, ["", ""]])}>
          <Icon n="plus" s={14} />
          Add
        </button>
      </h2>
      {rows.map((r, i) => (
        <div className="pkrow" key={i} style={{ gridTemplateColumns: aWidth ? `${aWidth}px minmax(0,1fr) 40px` : "minmax(0,1.4fr) minmax(0,1fr) 40px" }}>
          <input aria-label={a} placeholder={a} value={r[0]} onChange={(e) => set(i, 0, e.target.value)} />
          <input aria-label={b} placeholder={b} value={r[1]} onChange={(e) => set(i, 1, e.target.value)} />
          <button type="button" className="ib" aria-label="Remove" onClick={() => setRows(rows.filter((_, k) => k !== i))}>
            <Icon n="trash" s={14} />
          </button>
        </div>
      ))}
      {!rows.length && <p className="muted" style={{ fontSize: 14 }}>Nothing yet.</p>}
      <button type="button" className="ib ib-go" style={{ marginTop: 6 }} disabled={pending} onClick={onSave}>
        Save {title.toLowerCase()}
      </button>
    </div>
  );
}
