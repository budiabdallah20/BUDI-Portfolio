"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import type { Localized } from "@/data/human-side";

const copy = {
  "en": {
    "eyebrow": "Process",
    "approach": ["How I", "work"],
    "learning": "Currently learning",
    "principles": [
      [
        "Planning & analysis",
        "Map the goal, the audience and the constraints first — what the product must do, what it can skip, and what success looks like."
      ],
      [
        "Design",
        "Shape the screens and flows around the user's next action, then build the interface responsive from the very first sketch."
      ],
      [
        "Building the code",
        "Write clean, structured React and Next.js components, connected to real data and APIs."
      ],
      [
        "Launch & execution",
        "Ship the product, configure hosting and domains, and verify every core journey works live."
      ],
      [
        "Testing, performance & security",
        "Check loading speed, accessibility and failure cases, and harden inputs and permissions before handover."
      ]
    ]
  },
  "fr": {
    "eyebrow": "Processus",
    "approach": ["Ma", "méthode"],
    "learning": "En cours d’apprentissage",
    "principles": [
      [
        "Planification & analyse",
        "Cartographier d’abord l’objectif, le public et les contraintes : ce que le produit doit faire, ce qu’il peut éviter, et à quoi ressemble la réussite."
      ],
      [
        "Design",
        "Façonner les écrans et les parcours autour de la prochaine action de l’utilisateur, puis construire l’interface responsive dès la première maquette."
      ],
      [
        "Construction du code",
        "Écrire des composants React et Next.js propres et structurés, connectés à de vraies données et API."
      ],
      [
        "Lancement & exécution",
        "Mettre le produit en ligne, configurer l’hébergement et les domaines, et vérifier chaque parcours essentiel en conditions réelles."
      ],
      [
        "Tests, performance & sécurité",
        "Vérifier la vitesse de chargement, l’accessibilité et les cas d’erreur, et durcir les entrées et les permissions avant la livraison."
      ]
    ]
  }
} as const;

export default function ServiceMethod({ learning }: { learning: readonly Localized[] }) {
  const { lang } = useLanguage();
  const text = copy[lang];
  return (
      <section id="about-approach" className="about-chapter service-method" aria-labelledby="service-method-heading">
        <div className="about-chapter-lead">
          <p className="service-method-eyebrow" aria-hidden="true"><span className="ln" /><span className="num">01</span><span>{text.eyebrow}</span></p>
          <h3 className="about-chapter-title" id="service-method-heading">{text.approach[0]} <em>{text.approach[1]}</em></h3>
        </div>
        <div className="about-chapter-main">
          <ol className="service-method-timeline exp-timeline" data-step-timeline>
            {text.principles.map(([title, explanation], index) => <li key={title} data-cinema-reveal="method">
              <div className="exp-left"><h4>{title}</h4></div>
              <div className="exp-year" aria-hidden="true">{String(index + 1).padStart(2, "0")}</div>
              <span className="exp-rail" aria-hidden="true"><span className="exp-node" /></span>
              <div className="exp-desc"><p>{explanation}</p></div>
            </li>)}
          </ol>
          {learning.length > 0 && <aside className="cinema-learning" aria-labelledby="cinema-learning-title">
            <h4 id="cinema-learning-title">{text.learning}</h4>
            <ul>{learning.map(subject => <li key={subject.en}>{subject[lang]}</li>)}</ul>
          </aside>}
        </div>
      </section>
  );
}
