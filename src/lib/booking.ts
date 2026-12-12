import type { SiteBarber } from "./site-content";

/** A moment in the shop's own clock: the day as YYYY-MM-DD and the minutes since midnight. */
export type ShopClock = { date: string; minutes: number };

const SHOP_TIME_ZONE = "America/Sao_Paulo";

function toMinutes(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

const pad = (value: number) => String(value).padStart(2, "0");
const toTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/** 0 is Sunday. NaN for a date that does not exist. */
export const weekdayOf = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();

export function addDays(day: string, amount: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function shopClock(now: Date = new Date()): ShopClock {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SHOP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

/** Every start time the barber offers on that day, ignoring what is already taken. */
export function slotsFor(barber: SiteBarber, day: string, slotMinutes: number): string[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || barber.daysOff.includes(day)) return [];
  const work = barber.week[weekdayOf(day)];
  if (!work?.on || slotMinutes < 1) return [];
  const start = toMinutes(work.start);
  const end = toMinutes(work.end);
  if (start === null || end === null) return [];
  const slots: string[] = [];
  for (let at = start; at + slotMinutes <= end; at += slotMinutes) slots.push(toTime(at));
  return slots;
}

/** The start times a customer can still pick: not taken and not in the past. */
export function openSlots(
  barber: SiteBarber,
  day: string,
  slotMinutes: number,
  taken: readonly string[],
  now: ShopClock,
  daysAhead: number,
): string[] {
  if (day < now.date || day > addDays(now.date, daysAhead)) return [];
  return slotsFor(barber, day, slotMinutes).filter((slot) => {
    if (taken.includes(slot)) return false;
    return day > now.date || (toMinutes(slot) ?? 0) > now.minutes;
  });
}

/** Whether the calendar lets the customer pick that day for that barber. */
export function isBookableDay(
  barber: SiteBarber,
  day: string,
  slotMinutes: number,
  now: ShopClock,
  daysAhead: number,
): boolean {
  return openSlots(barber, day, slotMinutes, [], now, daysAhead).length > 0;
}

export const formatDay = (day: string, weekday: "long" | "short" = "long") =>
  new Intl.DateTimeFormat("pt-BR", { weekday, day: "2-digit", month: "2-digit", timeZone: "UTC" }).format(
    new Date(`${day}T12:00:00Z`),
  );
