"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Icon, NoaMark } from "./Icon";

export type NavItem = { href: string; icon: string; label: string; badge?: number };

export function Shell({
  items,
  who,
  extra,
  admin,
  children,
}: {
  items: NavItem[];
  who: { name: string; sub: string; initials: string; photo?: string | null };
  extra?: NavItem[];
  admin?: boolean;
  children: ReactNode;
}) {
  const path = usePathname();
  const on = (h: string) => (h === "/admin" ? path === h : path === h || path.startsWith(h + "/"));
  return (
    <div id="app">
      <aside className={"side" + (admin ? " admin" : "")}>
        <Link className="logo" href={admin ? "/admin" : "/app/today"}>
          <NoaMark />
          noa
        </Link>
        <div className="who">
          <div className="av" style={who.photo ? { backgroundImage: `url(${who.photo})`, color: "transparent" } : undefined}>
            {who.initials}
          </div>
          <div>
            <b>{who.name}</b>
            <small>{who.sub}</small>
          </div>
        </div>
        {items.map((i) => (
          <Link key={i.href} href={i.href} className={"nv" + (on(i.href) ? " on" : "")}>
            <Icon n={i.icon} s={19} />
            {i.label}
            {i.badge ? <span className="ct">{i.badge}</span> : null}
          </Link>
        ))}
        <div className="sep" />
        {extra?.map((i) => (
          <a key={i.href} href={i.href} className="nv" target={i.href.startsWith("/app") || i.href.startsWith("/admin") ? undefined : "_blank"} rel="noopener">
            <Icon n={i.icon} s={19} />
            {i.label}
          </a>
        ))}
        <div className="foot">
          <form action="/logout" method="post">
            <button className="nv">
              <Icon n="out" s={19} />
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="main">{children}</main>
      <nav className="bottom" aria-label="Sections">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className={on(i.href) ? "on" : ""}>
            <Icon n={i.icon} s={20} />
            {i.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

