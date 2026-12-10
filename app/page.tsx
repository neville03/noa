import Link from "next/link";
import { NoaMark } from "@/components/Icon";
import { getSession } from "@/lib/auth";

export default async function Home() {
  const s = await getSession();
  const office = s ? (s.role === "ADMIN" ? "/admin" : "/app/today") : null;
  return (
    <div className="home-hero gut">
      <div className="wrap" style={{ width: "100%", display: "flex", flexDirection: "column", flex: 1 }}>
        <header className="nav">
          <Link className="logo" href="/">
            <NoaMark />
            noa
          </Link>
          <div className="act">
            {office ? (
              <Link className="btn btn-cobalt btn-sm" href={office}>
                Open my office
              </Link>
            ) : (
              <>
                <Link className="btn btn-ghost btn-sm" href="/login">
                  Sign in
                </Link>
                <Link className="btn btn-cobalt btn-sm" href="/join">
                  Join free
                </Link>
              </>
            )}
          </div>
        </header>
        <div className="home-grid">
          <div>
            <p className="eyebrow" style={{ color: "var(--cobalt)" }}>
              For performers and athletes
            </p>
            <h1>
              The manager in your <em>pocket.</em>
            </h1>
            <p style={{ fontSize: 20, color: "var(--stage-muted)", maxWidth: "36ch", marginTop: 16 }}>
              Your own website, opportunities matched to your talent, and merch you never have to stock. Noa runs the business side so you can focus on the work.
            </p>
            <div style={{ display: "flex", gap: 10, marginTop: 26, flexWrap: "wrap" }}>
              <Link className="btn btn-sun" href="/join">
                Set up my office · 2 minutes
              </Link>
              <Link className="btn btn-quiet" href="/login">
                Sign in
              </Link>
            </div>
            <div className="home-mods">
              {["Today", "Opportunities", "Website", "Merch"].map((m) => (
                <span key={m} className="chip c-info">
                  {m}
                </span>
              ))}
            </div>
          </div>
          <div className="home-pics">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/singer.webp" alt="A singer performing" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/hoops.webp" alt="A basketball player" />
          </div>
        </div>
      </div>
    </div>
  );
}
