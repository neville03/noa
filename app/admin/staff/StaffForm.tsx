"use client";
import { useActionState, useEffect, useRef } from "react";
import { Submit } from "@/components/ui/Submit";
import { toast } from "@/components/ui/Toast";
import { addStaff } from "../actions";

export function StaffForm() {
  const [state, action] = useActionState(addStaff, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) {
      toast(state.msg ?? "Added");
      ref.current?.reset();
    }
  }, [state]);
  return (
    <form className="box f" action={action} ref={ref}>
      <h2>Add a staff account</h2>
      {state && !state.ok && <div className="err">{state.msg}</div>}
      <div className="fld">
        <label htmlFor="s-email">Email</label>
        <input id="s-email" name="email" type="email" required />
      </div>
      <div className="fld">
        <label htmlFor="s-pw">Temporary password</label>
        <input id="s-pw" name="password" type="text" minLength={10} required autoComplete="off" />
        <div className="h">Share it privately. At least 10 characters.</div>
      </div>
      <div className="mact">
        <Submit>Add staff</Submit>
      </div>
    </form>
  );
}
