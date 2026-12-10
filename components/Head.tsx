import type { ReactNode } from "react";

export function Head({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="top">
      <h1>{title}</h1>
      {children && <div className="r">{children}</div>}
    </div>
  );
}
