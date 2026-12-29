/** Dates the way the diary stores them, and the arithmetic the calendar needs to build a month. */

/**
 * Formats a Date as a plain day, '2026-09-12'. Deliberately not toISOString(): that converts to UTC,
 * which lands on the previous day for anything before 02:00 local time in Hungary.
 */
export function toIsoDate(value: Date): string {
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, '0');
  const day = `${value.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * A local Date at midnight from a stored day. The explicit time matters: "2026-09-12" on its own
 * is parsed as UTC, which is the day before for anyone west of Greenwich and an hour off here.
 */
export function fromIsoDate(value: string): Date {
  return new Date(`${value}T00:00:00`);
}

/** Today, as the diary stores days. */
export function today(): string {
  return toIsoDate(new Date());
}

/** The Monday of the week a day falls in. Hungarian weeks start there, not on Sunday. */
export function startOfWeek(value: Date): Date {
  const monday = new Date(value);
  // getDay() is 0 on Sunday, which is the last day of the week here rather than the first.
  const offset = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - offset);
  return monday;
}

/** The first of the month a day falls in. */
export function startOfMonth(value: Date): Date {
  return new Date(value.getFullYear(), value.getMonth(), 1);
}

/** How many days that month has. Day 0 of the next month is the last day of this one. */
export function daysInMonth(value: Date): number {
  return new Date(value.getFullYear(), value.getMonth() + 1, 0).getDate();
}

/**
 * The ISO 8601 week number. Weeks run Monday to Sunday and week 1 is the one holding 4 January,
 * which is what the calendar's week column counts in.
 */
export function isoWeek(value: Date): number {
  // Anchored on the Thursday of the week rather than on the Monday: the year that Thursday falls
  // in is the week's year, which is what makes the turn of the year come out right.
  const thursday = addDays(startOfWeek(value), 3);
  const firstThursday = addDays(startOfWeek(new Date(thursday.getFullYear(), 0, 4)), 3);

  // Rounded, not floored: a clock change makes one of these weeks an hour short of seven days.
  return Math.round((thursday.getTime() - firstThursday.getTime()) / WEEK_MS) + 1;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function addDays(value: Date, days: number): Date {
  const shifted = new Date(value);
  shifted.setDate(shifted.getDate() + days);
  return shifted;
}

/**
 * The same day of the month, `months` away. Clamped to the end of the target month, so stepping
 * from 31 January lands on 28 February rather than skidding into March.
 */
export function addMonths(value: Date, months: number): Date {
  const shifted = new Date(value.getFullYear(), value.getMonth() + months, 1);
  const lastDay = new Date(shifted.getFullYear(), shifted.getMonth() + 1, 0).getDate();
  shifted.setDate(Math.min(value.getDate(), lastDay));
  return shifted;
}

/** Every day of a range as the diary stores them, both ends included. */
export function datesBetween(from: string, to: string): string[] {
  const dates: string[] = [];
  for (let day = fromIsoDate(from); toIsoDate(day) <= to; day = addDays(day, 1))
    dates.push(toIsoDate(day));
  return dates;
}
