import type { CSSProperties } from "react";

/** Photo mock-up of a tee, hoodie or cap with the creative's print on it. Pure, works on server and client. */
const FONTS: Record<string, string> = {
  display: "'Bricolage Grotesque', 'Arial Black', sans-serif",
  mono: "'DM Mono', monospace",
  script: "Georgia, 'Times New Roman', serif",
};
const MPH: Record<string, { src: string; ar: number; x: number; y: number; w: number; h?: number; fs: number; patch?: boolean }> = {
  tee: { src: "/merch/tee.webp", ar: 640 / 690, x: 0.5, y: 0.33, w: 0.44, fs: 0.085 },
  hoodie: { src: "/merch/hoodie.webp", ar: 640 / 697, x: 0.5, y: 0.47, w: 0.36, fs: 0.07 },
  cap: { src: "/merch/cap.webp", ar: 640 / 502, x: 0.495, y: 0.515, w: 0.33, h: 0.3, fs: 0.05, patch: true },
};
const lum = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000;
};

export type MockProduct = { type: string; name?: string; text: string; font: string; color: string; ink: string; logo?: string | null };

export function MerchMock({ p, size = 200 }: { p: MockProduct; size?: number }) {
  const M = MPH[p.type] ?? MPH.tee;
  const bw = Math.round(M.ar >= 1 ? size : size * M.ar);
  const bh = Math.round(M.ar >= 1 ? size / M.ar : size);
  const col = p.color || "#FFFFFF";
  const ink = p.ink || "#111527";
  const lines = String(p.text || "").split("\n").slice(0, 3);
  const long = Math.max(3, ...lines.map((l) => l.length));
  let fs = Math.min(M.fs * bw * 1.6, (M.w * bw * 1.75) / long);
  if (M.patch && M.h) fs = Math.min(fs, (M.h * bh * 0.8) / lines.length);

  const printStyle: CSSProperties = M.patch
    ? {
        left: M.x * 100 + "%",
        top: M.y * 100 + "%",
        width: M.w * 100 + "%",
        height: (M.h ?? 0) * 100 + "%",
        background: ink,
        color: col,
        borderRadius: Math.max(3, bw * 0.025),
        display: "grid",
        placeItems: "center",
        boxShadow: `inset 0 0 0 ${Math.max(1, bw * 0.006)}px rgba(255,255,255,.35),0 1px 2px rgba(0,0,0,.35)`,
      }
    : {
        left: M.x * 100 + "%",
        top: M.y * 100 + "%",
        width: M.w * 100 + "%",
        color: ink,
        ...(lum(ink) < 150 ? { mixBlendMode: "multiply" } : { opacity: 0.95 }),
      };

  return (
    <div className="mkp" style={{ width: size, height: size }} role="img" aria-label={(p.name || "Product") + " mock-up"}>
      <div className="mkp-in" style={{ width: bw, height: bh }}>
        <div className="mkp-b" style={{ backgroundImage: `url(${M.src})` }} />
        <div className="mkp-t" style={{ background: col, WebkitMaskImage: `url(${M.src})`, maskImage: `url(${M.src})` }} />
        <div className="mkp-p" style={{ ...printStyle, fontFamily: FONTS[p.font] ?? FONTS.display, fontSize: fs.toFixed(1) + "px" }}>
          {p.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.logo} alt="" style={{ width: Math.round(M.w * bw * 0.8), height: "auto", display: "block" }} />
          ) : (
            lines.map((l, i) => <div key={i}>{l}</div>)
          )}
        </div>
      </div>
    </div>
  );
}
