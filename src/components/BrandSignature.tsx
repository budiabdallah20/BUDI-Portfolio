import { useId } from "react";
import { BUDI_WORDMARK_PATH } from "@/lib/brand";
import "./brand-signature.css";

const words = [
  { word: "Build", center: "16.1%" },
  { word: "Unify", center: "41.1%" },
  { word: "Design", center: "68.5%" },
  { word: "Innovate", center: "88.7%" },
];

export default function BrandSignature({ variant = "compact" }: {
  variant?: "compact" | "expanded" | "mark";
}) {
  const gold = useId();
  const markOnly = variant === "mark";

  return (
    <span className={`budi-signature budi-brand budi-signature--${variant}`} dir="ltr" lang="en">
      {!markOnly && <span className="sr-only">BUDI: </span>}
      <span className="budi-signature-mark" aria-hidden="true">
        <svg viewBox={markOnly ? "0 0 114 72" : "-6 12 124 47"} focusable="false">
          <defs>
            <linearGradient id={gold} x1="0%" x2="24%" y1="0%" y2="100%">
              <stop offset="0" stopColor="var(--budi-gold)" />
              <stop offset=".28" stopColor="var(--budi-highlight)" />
              <stop offset=".43" stopColor="var(--budi-gold)" />
              <stop offset=".49" stopColor="var(--budi-highlight)" />
              <stop offset=".65" stopColor="var(--budi-gold)" />
              <stop offset="1" stopColor="var(--budi-deep-gold)" />
            </linearGradient>
          </defs>
          <path fill={`url(#${gold})`} fillRule="evenodd" d={BUDI_WORDMARK_PATH} />
        </svg>
      </span>
      {!markOnly && <span className="budi-signature-words">
        {words.map(({ word, center }, index) => (
          <span key={word} style={{ left: center }}>
            {word}{index < words.length - 1 && <span className="sr-only">, </span>}
          </span>
        ))}
      </span>}
    </span>
  );
}
