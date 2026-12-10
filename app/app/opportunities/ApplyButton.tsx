"use client";
import { useState, useTransition } from "react";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/components/ui/Toast";
import { Icon } from "@/components/Icon";
import { applyOpp } from "../actions";

export function ApplyButton({ id, title, draft }: { id: string; title: string; draft: string }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(draft);
  const [pending, start] = useTransition();
  return (
    <>
      <button type="button" className="ib ib-go" onClick={() => setOpen(true)}>
        Apply with Noa
      </button>
      {open && (
        <Modal title={"Apply: " + title} onClose={() => setOpen(false)}>
          <div className="f">
            <p className="muted">Noa drafted this from your profile. Edit anything, then send.</p>
            <div className="fld">
              <label htmlFor={"apt-" + id}>Application</label>
              <textarea id={"apt-" + id} rows={11} value={text} onChange={(e) => setText(e.target.value)} />
            </div>
            <div className="sharebox">
              <span>
                <Icon n="page" s={14} /> Website link included
              </span>
            </div>
            <div className="mact">
              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => {
                  navigator.clipboard?.writeText(text);
                  toast("Copied");
                }}
              >
                <Icon n="copy" s={16} />
                Copy
              </button>
              <button
                type="button"
                className="btn btn-cobalt"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    const r = await applyOpp(id, text);
                    toast(r.msg ?? "Sent");
                    if (r.ok) setOpen(false);
                  })
                }
              >
                {pending ? "Sending…" : "Send application"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
