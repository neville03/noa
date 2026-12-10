"use client";

import { useActionState, useState } from "react";
import { Submit } from "@/components/ui/Submit";
import { STYLE_TAGS, TAX } from "@/lib/catalog";
import { join } from "../auth-actions";

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30);

export function JoinForm() {
  const [state, action] = useActionState(join, null);
  const [step, setStep] = useState(1);
  const [cat, setCat] = useState("music");
  const [sub, setSub] = useState("vocalist");
  const [tags, setTags] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [handleTouched, setHandleTouched] = useState(false);
  const [city, setCity] = useState("Kampala");

  const next = (e: React.MouseEvent) => {
    const box = (e.currentTarget as HTMLElement).closest("[data-step]");
    const bad = box && Array.from(box.querySelectorAll("input")).find((i) => !i.checkValidity());
    if (bad) return bad.reportValidity();
    setStep(step + 1);
  };

  return (
    <form className="f" action={action}>
      <div className="steps-dots" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <i key={n} className={n <= step ? "on" : ""} />
        ))}
      </div>
      {state && <div className="err">{state.msg}</div>}

      <div data-step="1" hidden={step !== 1} className="f">
        <h2>What&apos;s your talent?</h2>
        <div className="picker">
          {Object.entries(TAX).map(([k, v]) => (
            <label key={k}>
              <input
                type="radio"
                name="category"
                value={k}
                checked={cat === k}
                onChange={() => {
                  setCat(k);
                  setSub(Object.keys(v.subs)[0]);
                  setTags([]);
                }}
              />
              {v.n}
            </label>
          ))}
        </div>
        <div className="fld">
          <label>Speciality</label>
          <div className="picker">
            {Object.entries(TAX[cat].subs).map(([k, v]) => (
              <label key={k}>
                <input type="radio" name="sub" value={k} checked={sub === k} onChange={() => setSub(k)} />
                {v}
              </label>
            ))}
          </div>
        </div>
        <div className="fld">
          <label>{cat === "sport" ? "Highest level so far" : "Styles (pick any)"}</label>
          <div className="chips" style={{ marginBottom: 0 }}>
            {STYLE_TAGS[cat].map((t) => {
              const v = t.toLowerCase();
              return (
                <button type="button" key={t} className={"fchip" + (tags.includes(v) ? " on" : "")} onClick={() => setTags(tags.includes(v) ? tags.filter((x) => x !== v) : [...tags, v])}>
                  {t}
                </button>
              );
            })}
          </div>
          <input type="hidden" name="tags" value={tags.join(",")} />
        </div>
        <button type="button" className="btn btn-cobalt" onClick={next}>
          Next
        </button>
      </div>

      <div data-step="2" hidden={step !== 2} className="f">
        <h2>About you</h2>
        <div className="fld">
          <label htmlFor="name">Your name or stage name</label>
          <input
            id="name"
            name="name"
            required
            minLength={2}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!handleTouched) setHandle(slug(e.target.value));
            }}
          />
        </div>
        <div className="fld">
          <label htmlFor="title">What you do, in a few words</label>
          <input id="title" name="title" placeholder={TAX[cat].subs[sub]} />
        </div>
        <div className="fld">
          <label htmlFor="city">City</label>
          <input id="city" name="city" required value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
        <div className="fld">
          <label htmlFor="handle">Your web address</label>
          <input
            id="handle"
            name="handle"
            required
            pattern="[a-z0-9][a-z0-9\-]{1,28}[a-z0-9]"
            value={handle}
            onChange={(e) => {
              setHandleTouched(true);
              setHandle(slug(e.target.value));
            }}
          />
          <div className="h">noa.ug/{handle || "your-name"}</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn btn-quiet" onClick={() => setStep(1)}>
            Back
          </button>
          <button type="button" className="btn btn-cobalt" onClick={next}>
            Next
          </button>
        </div>
      </div>

      <div data-step="3" hidden={step !== 3} className="f">
        <h2>Your account</h2>
        <div className="fld">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required={step === 3} />
        </div>
        <div className="fld">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required={step === 3} />
          <div className="h">At least 8 characters.</div>
        </div>
        <div className="fld">
          <label htmlFor="whatsapp">WhatsApp number (optional)</label>
          <input id="whatsapp" name="whatsapp" placeholder="0772 000 000" />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn btn-quiet" onClick={() => setStep(2)}>
            Back
          </button>
          <Submit pendingText="Setting up…">Build my office</Submit>
        </div>
      </div>
    </form>
  );
}
