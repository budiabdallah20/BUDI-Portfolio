/** Pure date math for the live About counters. Inputs are validated. */

export function parseISODate(value: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function fullYears(from: Date, to: Date): number {
  let years = to.getFullYear() - from.getFullYear();
  const monthDiff = to.getMonth() - from.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && to.getDate() < from.getDate())) years -= 1;
  return Math.max(0, years);
}

export function totalDays(from: Date, to: Date): number {
  return Math.max(0, Math.floor((to.getTime() - from.getTime()) / 86_400_000));
}

export function clockParts(from: Date, to: Date): { h: string; m: string; s: string } {
  const remainder = Math.max(0, to.getTime() - from.getTime()) % 86_400_000;
  const pad = (n: number): string => String(n).padStart(2, "0");
  return {
    h: pad(Math.floor(remainder / 3_600_000)),
    m: pad(Math.floor((remainder % 3_600_000) / 60_000)),
    s: pad(Math.floor((remainder % 60_000) / 1000)),
  };
}

export function daysToBirthday(from: Date, to: Date): number {
  const startOfDay = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const today = startOfDay(to);
  let next = new Date(to.getFullYear(), from.getMonth(), from.getDate());
  if (next.getTime() < today.getTime()) {
    next = new Date(to.getFullYear() + 1, from.getMonth(), from.getDate());
  }
  return Math.round((next.getTime() - today.getTime()) / 86_400_000);
}

const cairoCalendar = new Intl.DateTimeFormat("en", {
  timeZone: "Africa/Cairo",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

function monthOnDay(origin: Date, offset: number): number {
  const year = origin.getUTCFullYear();
  const month = origin.getUTCMonth() + offset;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return Date.UTC(year, month, Math.min(origin.getUTCDate(), lastDay));
}

/** Compare civil dates in Cairo. UTC here represents a date, not the birth time. */
export function cairoAge(birthDate: string, instant: Date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || !Number.isFinite(instant.getTime())) return null;
  const birth = new Date(birthDate + "T00:00:00Z");
  if (!Number.isFinite(birth.getTime()) || !birth.toISOString().startsWith(birthDate + "T")) return null;
  const fields = cairoCalendar.formatToParts(instant);
  const get = (type: "year" | "month" | "day") => Number(fields.find(field => field.type === type)?.value);
  const year = get("year");
  const month = get("month") - 1;
  const today = Date.UTC(year, month, get("day"));
  if (today < birth.getTime()) return null;
  let months = (year - birth.getUTCFullYear()) * 12 + month - birth.getUTCMonth();
  if (monthOnDay(birth, months) > today) months--;
  const nextBirthday = monthOnDay(birth, Math.ceil(months / 12) * 12);
  return {
    years: Math.floor(months / 12),
    months: months % 12,
    days: (today - monthOnDay(birth, months)) / 86_400_000,
    totalDays: (today - birth.getTime()) / 86_400_000,
    daysToBirthday: ((nextBirthday < today ? monthOnDay(birth, (Math.floor(months / 12) + 1) * 12) : nextBirthday) - today) / 86_400_000,
  };
}
