import type { Lang } from "@/i18n/dictionaries";

export type Destination = { id: string; label: Record<Lang, string> };

export function validBookmark(value: string | null, destinations: readonly Destination[]) {
  return value && destinations.some(({ id }) => id === value) ? value : null;
}

export function chooseDestination(destinations: readonly Destination[], current: string, previous: string, random: number) {
  const available = destinations.filter(({ id }) => id !== current);
  const fresh = available.filter(({ id }) => id !== previous);
  const pool = fresh.length ? fresh : available;
  return pool[Math.min(pool.length - 1, Math.max(0, Math.floor(random * pool.length)))];
}
