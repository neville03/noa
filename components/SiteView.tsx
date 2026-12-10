import type { CSSProperties, ReactNode } from "react";
import { THEMES, type Kind, type SectionKey } from "@/lib/catalog";
import { short, ugx } from "@/lib/format";
import { MerchMock, type MockProduct } from "./MerchMock";

export type SiteData = {
  handle: string;
  name: string;
  firstName: string;
  title: string;
  city: string;
  kind: Kind;
  photo: string | null;
  socials: Record<string, number>;
  packages: { name: string; price: number }[];
  theme: string;
  headline: string;
  story: string;
  sections: Partial<Record<SectionKey, boolean>>;
  highlights: [string, string][];
  gallery: { src: string; cap?: string }[];
  testimonials: [string, string][];
  products: (MockProduct & { id: string; name: string; price: number })[];
};

/**
 * The creative's public website. Rendered live at /[handle] and as a scaled preview in the Website editor.
 * `bookingForm` and `buy` are slots so the live page can plug in working client components.
 */
export function SiteView({
  d,
  live,
  bookingForm,
  buy,
}: {
  d: SiteData;
  live: boolean;
  bookingForm?: ReactNode;
  buy?: (productId: string) => ReactNode;
}) {
  const t = THEMES[d.theme] ?? THEMES.stage;
  const ath = d.kind === "ATHLETE";
  const S = d.sections;
  const vars = {
    "--sbg": t.bg,
    "--sfg": t.fg,
    "--smu": t.mu,
    "--sac": t.ac,
    "--scard": t.card,
    "--sline": t.line,
    "--sacink": t.acInk,
  } as CSSProperties;
  const cover = d.gallery[0]?.src ?? d.photo ?? (ath ? "/photos/hoops.webp" : "/photos/singer.webp");
  const followers = Object.values(d.socials).reduce((a, b) => a + (Number(b) || 0), 0);
  const topSocials = Object.entries(d.socials)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  const bookLabel = ath ? "Get in touch" : "Book " + d.firstName;
  const a = (id: string) => (live ? "#" + id : undefined);

  return (
    <div className={"site" + (live ? " live" : "")} style={vars}>
      <header className="s-nav">
        <b>{d.name}</b>
        <nav>
          {S.about && <a href={a("s-about")}>About</a>}
          {S.work && d.packages.length > 0 && <a href={a("s-work")}>{ath ? "Clinics" : "Work with me"}</a>}
          {S.shop && d.products.length > 0 && <a href={a("s-shop")}>Shop</a>}
        </nav>
        {S.contact && (
          <a className="s-btn" href={a("s-contact")} style={{ textDecoration: "none" }}>
            {ath ? "Contact" : "Book"}
          </a>
        )}
      </header>

      <section className="s-hero">
        <div className="s-cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt={d.name} />
        </div>
        <div className="s-herotxt">
          <span className="s-kick">
            {d.title} · {d.city}
          </span>
          <h1>{d.name}</h1>
          <p>{d.headline}</p>
          {S.contact && (
            <div className="s-ctas">
              <a className="s-btn" href={a("s-contact")} style={{ textDecoration: "none" }}>
                {bookLabel}
              </a>
            </div>
          )}
        </div>
      </section>

      {(followers > 0 || d.packages.length > 0) && (
        <section className="s-stats">
          {topSocials.map(([k, v]) => (
            <div key={k}>
              <b>{short(v)}</b>
              <span>{k}</span>
            </div>
          ))}
          <div>
            <b>{short(followers)}</b>
            <span>Followers across platforms</span>
          </div>
        </section>
      )}

      {S.about && d.story && (
        <section className="s-sec s-about" id="s-about">
          <h2>{ath ? "My game" : "My story"}</h2>
          <div className="s-story">
            {d.story.split(/\n\s*\n/).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>
      )}

      {S.highlights && d.highlights.length > 0 && (
        <section className="s-sec">
          <h2>Highlights</h2>
          <ol className="s-tl">
            {d.highlights.map((h, i) => (
              <li key={i}>
                <span>{h[0]}</span>
                <b>{h[1]}</b>
              </li>
            ))}
          </ol>
        </section>
      )}

      {S.gallery && d.gallery.length > 0 && (
        <section className="s-sec">
          <h2>Gallery</h2>
          <div className="s-gal">
            {d.gallery.map((g, i) => (
              <figure key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.src} alt={g.cap || ""} loading="lazy" />
                {g.cap && <figcaption>{g.cap}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {S.work && d.packages.length > 0 && (
        <section className="s-sec" id="s-work">
          <h2>{ath ? "Clinics and appearances" : "Work with me"}</h2>
          <div className="s-pk">
            {d.packages.map((p, i) => (
              <div key={i}>
                <b>{p.name}</b>
                <span>From {ugx(p.price)}</span>
                {S.contact && (
                  <a className="s-btn small" href={a("s-contact")} style={{ textDecoration: "none" }}>
                    Request
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {S.testimonials && d.testimonials.length > 0 && (
        <section className="s-sec">
          <h2>What people say</h2>
          <div className="s-quotes">
            {d.testimonials.map((q, i) => (
              <blockquote key={i}>
                <p>{q[0]}</p>
                <cite>{q[1]}</cite>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {S.shop && d.products.length > 0 && (
        <section className="s-sec" id="s-shop">
          <h2>Official merch</h2>
          <div className="s-shop">
            {d.products.map((p) => (
              <div className="s-prod" key={p.id}>
                <div className="s-pimg">
                  <MerchMock p={p} size={180} />
                </div>
                <b>{p.name}</b>
                <span>{ugx(p.price)}</span>
                {buy ? buy(p.id) : <span className="s-btn small">Buy</span>}
              </div>
            ))}
          </div>
          <p className="s-note">Printed to order and delivered in Kampala. Pay with MTN or Airtel.</p>
        </section>
      )}

      {Object.keys(d.socials).length > 0 && (
        <section className="s-sec">
          <h2>Follow the daily stuff</h2>
          <p className="s-note" style={{ marginBottom: 12 }}>
            My everyday content lives on social. Everything for bookings, merch and press lives here.
          </p>
          <div className="s-soc">
            {Object.entries(d.socials).map(([k, v]) => (
              <a key={k}>
                {k}
                <span>{short(v)}</span>
              </a>
            ))}
          </div>
        </section>
      )}

      {S.contact && (
        <section className="s-sec s-contact" id="s-contact">
          <h2>{bookLabel}</h2>
          {bookingForm ?? (
            <div className="s-form">
              <label>
                Your name or company
                <input disabled />
              </label>
              <label>
                What do you need?
                <input disabled />
              </label>
              <span className="s-btn">Send request</span>
            </div>
          )}
        </section>
      )}

      <footer className="s-foot">
        <span>© {new Date().getFullYear()} {d.name}</span>
        <span>Managed by Noa · noa.ug/{d.handle}</span>
      </footer>
    </div>
  );
}
