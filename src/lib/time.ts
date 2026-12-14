// The whole business runs on Caracas time (UTC−4, no DST). Never rely on the server's TZ:
// Vercel runs in UTC. Every "today", weekday or "HH:mm" goes through these helpers.
import { formatInTimeZone, fromZonedTime, toZonedTime } from "date-fns-tz";

export const TZ = "America/Caracas";

/** "2026-12-15": the Caracas calendar date of an instant. */
export function caracasDateKey(at: Date = new Date()): string {
  return formatInTimeZone(at, TZ, "yyyy-MM-dd");
}

/** 0 = Sunday … 6 = Saturday, in Caracas. */
export function caracasWeekday(at: Date = new Date()): number {
  return toZonedTime(at, TZ).getDay();
}

/** Absolute instant for a Caracas date ("2026-12-15") and wall-clock time ("18:30"). */
export function caracasDateTime(dateKey: string, hhmm: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) throw new Error(`Invalid date "${dateKey}"`);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hhmm)) throw new Error(`Invalid time "${hhmm}"`);
  return fromZonedTime(`${dateKey}T${hhmm}:00`, TZ);
}

/** Format an instant in Caracas time, e.g. formatCaracas(d, "HH:mm"). */
export function formatCaracas(at: Date, pattern: string): string {
  return formatInTimeZone(at, TZ, pattern);
}
