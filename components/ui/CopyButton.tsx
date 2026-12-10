"use client";
import { Icon } from "../Icon";
import { toast } from "./Toast";

export function CopyButton({ text, label = "Copy", className = "btn btn-quiet btn-sm" }: { text: string; label?: string; className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        navigator.clipboard?.writeText(text);
        toast("Copied: " + text);
      }}
    >
      <Icon n="copy" s={16} />
      {label}
    </button>
  );
}
