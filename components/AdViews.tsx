import type { Ad } from "@prisma/client";

export function AdCard({ a }: { a: Ad }) {
  const body = (
    <>
      <span className="adl">Sponsored · {a.advertiser}</span>
      <b>{a.title}</b>
      <span className="muted">{a.sub}</span>
      <a className="ib" href={"/go/" + a.id} target="_blank" rel="noopener sponsored">
        {a.cta}
      </a>
    </>
  );
  return a.image ? (
    <div className="adcard hasimg">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="adimg" src={a.image} alt={a.advertiser + " ad"} loading="lazy" />
      <div className="adb">{body}</div>
    </div>
  ) : (
    <div className="adcard">{body}</div>
  );
}

export function AdBanner({ a }: { a: Ad }) {
  return (
    <div className={"banner" + (a.image ? " hasimg" : "")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {a.image && <img className="bimg" src={a.image} alt={a.advertiser + " ad"} />}
      <span className="adl">Sponsored</span>
      <div>
        <b>{a.title}</b>
        <span className="muted" style={{ display: "block", fontSize: 14 }}>
          {a.advertiser} · {a.sub}
        </span>
      </div>
      <a className="ib" href={"/go/" + a.id} target="_blank" rel="noopener sponsored">
        {a.cta}
      </a>
    </div>
  );
}
