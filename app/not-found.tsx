import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
      <div>
        <h1 style={{ fontSize: 48, fontWeight: 800 }}>Nothing here</h1>
        <p className="muted" style={{ margin: "12px 0 20px" }}>
          This page doesn&apos;t exist, or the talent has hidden it.
        </p>
        <Link className="btn btn-cobalt" href="/">
          Go to Noa
        </Link>
      </div>
    </div>
  );
}
