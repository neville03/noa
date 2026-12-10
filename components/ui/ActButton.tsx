"use client";
import { useTransition, type ReactNode } from "react";
import { toast } from "./Toast";

type Res = { ok: boolean; msg?: string };

/** A button that runs a (bound) server action and shows its message as a toast. */
export function ActButton({
  action,
  children,
  className = "ib",
  confirm,
  label,
}: {
  action: () => Promise<Res>;
  children: ReactNode;
  className?: string;
  confirm?: string;
  label?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className={className}
      disabled={pending}
      aria-label={label}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        start(async () => {
          const r = await action();
          if (r.msg) toast(r.msg);
        });
      }}
    >
      {children}
    </button>
  );
}

/** Accessible on/off switch backed by a server action. */
export function Toggle({ on, action, label }: { on: boolean; action: (v: boolean) => Promise<Res>; label: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className={"tg" + (on ? " on" : "")}
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await action(!on);
          if (r.msg) toast(r.msg);
        })
      }
    />
  );
}
