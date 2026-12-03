"use client";

import type { ReactNode } from "react";
import SectionCounter from "./SectionCounter";
import "./showcase.css";

export default function ShowcaseSection({ id, number, title, subtitle, count, label, children, studio = false }: {
  id: string; number: string; title: string; subtitle?: string; count: number; label: string; children: ReactNode; studio?: boolean;
}) {
  return <section id={id} className={studio ? "showcase-section dark-studio" : "showcase-section"} aria-labelledby={id + "-heading"}>
    <div className="showcase-shell">
      <header className="showcase-heading" data-section-reveal>
        <div>
          <p className="showcase-index">{number} <span>{label}</span></p>
          <h2 id={id + "-heading"}>{title}</h2>
          {subtitle && <p className="showcase-subtitle">{subtitle}</p>}
        </div>
        <SectionCounter count={count} label={label} />
      </header>
      {children}
    </div>
  </section>;
}
