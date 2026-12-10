"use client";
import { useEffect, type ReactNode } from "react";

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [onClose]);
  return (
    <div className="mb" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={"md" + (wide ? " md-wide" : "")} role="dialog" aria-modal="true" aria-label={title}>
        <h2>
          {title}
          <button type="button" className="x" onClick={onClose} aria-label="Close">
            ×
          </button>
        </h2>
        {children}
      </div>
    </div>
  );
}
