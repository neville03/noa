"use client";
import { useActionState } from "react";
import { Submit } from "@/components/ui/Submit";
import { login } from "../auth-actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(login, null);
  return (
    <form className="f" action={action}>
      {state && <div className="err">{state.msg}</div>}
      <input type="hidden" name="next" value={next} />
      <div className="fld">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="fld">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <Submit pendingText="Signing in…">Sign in</Submit>
    </form>
  );
}
