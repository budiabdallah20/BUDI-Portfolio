import type { Localized } from "@/data/human-side";
import type { Lang } from "@/i18n/dictionaries";
import CinematicCount from "@/components/home/CinematicCount";

export type SupportCounterConfig = { label: Localized } & (
  | { state: "ready"; value: number }
  | { state: "loading" | "unavailable" | "disabled" }
);

const states = {
  loading: { en: "Loading", fr: "Chargement" },
  unavailable: { en: "Unavailable", fr: "Indisponible" },
  disabled: { en: "Disabled", fr: "Désactivé" },
} as const;

export function SupportCounter({ config, lang }: { config?: SupportCounterConfig; lang: Lang }) {
  if (!config) return null;
  const value = config.state === "ready" ? config.value : null;
  const state = config.state === "ready" ? "unavailable" : config.state;
  return <dl className="support-counter" aria-busy={config.state === "loading"}>
    <dt>{config.label[lang]}</dt>
    <dd>{value !== null && Number.isSafeInteger(value) && value >= 0 ? <CinematicCount value={value} onView /> : states[state][lang]}</dd>
  </dl>;
}
