import type { ReactNode } from "react";
import CinematicCount from "@/components/home/CinematicCount";

export default function ProofHeading({ id, eyebrow, lines, count, countLabel, children }: {
  id: string; eyebrow: string; lines: string[]; count?: number | null; countLabel?: string; children?: ReactNode;
}) {
  return <header className="proof-heading" data-cinema-reveal="heading">
    <div>
      <p className="cinema-eyebrow">{eyebrow}</p>
      <h2 className="cinema-section-title" id={id}>{lines.map(line =>
        <span className="cinema-section-line" key={line}><span>{line}</span></span>,
      )}</h2>
      {children}
    </div>
    {count !== undefined && <div className="proof-count">
      <strong><CinematicCount value={count} onView /></strong><span>{countLabel}</span>
    </div>}
  </header>;
}
