import Link from "next/link";
import type { ReactNode } from "react";
import { NoaMark } from "./Icon";

export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth-art">
        <Link className="logo" href="/">
          <NoaMark />
          noa
        </Link>
        <h1>The manager in your pocket.</h1>
        <div className="pics">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/singer.webp" alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/hoops.webp" alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/dancers.webp" alt="" />
        </div>
      </div>
      <div className="auth-form">
        <div className="card">{children}</div>
      </div>
    </div>
  );
}
