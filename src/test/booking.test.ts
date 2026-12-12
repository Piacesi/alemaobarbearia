import { describe, expect, it } from "vitest";

import { isBookableDay, openSlots, slotsFor } from "@/lib/booking";
import { defaultSiteContent } from "@/lib/site-content";

// Tuesday to Friday 10h-19h, Saturday 9h-17h, Sunday and Monday off
const barber = { ...defaultSiteContent.barbers[0]!, daysOff: ["2026-12-18"] };
const now = { date: "2026-12-15", minutes: 14 * 60 }; // a Tuesday, 14:00

describe("booking availability", () => {
  it("offers no day when the barber does not work", () => {
    expect(isBookableDay(barber, "2026-12-20", 30, now, 30)).toBe(false); // Sunday
    expect(isBookableDay(barber, "2026-12-21", 30, now, 30)).toBe(false); // Monday
    expect(isBookableDay(barber, "2026-12-16", 30, now, 30)).toBe(true); // Wednesday
  });

  it("offers no slot on a day off set by the owner", () => {
    expect(slotsFor(barber, "2026-12-18", 30)).toEqual([]);
  });

  it("fits the slots inside the working hours of that weekday", () => {
    const saturday = slotsFor(barber, "2026-12-19", 30);
    expect(saturday[0]).toBe("09:00");
    expect(saturday.at(-1)).toBe("16:30");
  });

  it("hides a slot another customer already took", () => {
    const open = openSlots(barber, "2026-12-16", 30, ["10:00", "15:30"], now, 30);
    expect(open).not.toContain("10:00");
    expect(open).not.toContain("15:30");
    expect(open).toContain("10:30");
  });

  it("hides the hours that already passed today", () => {
    const open = openSlots(barber, "2026-12-15", 30, [], now, 30);
    expect(open[0]).toBe("14:30");
  });

  it("offers nothing in the past or beyond the booking window", () => {
    expect(openSlots(barber, "2026-12-11", 30, [], now, 30)).toEqual([]);
    expect(openSlots(barber, "2027-02-02", 30, [], now, 30)).toEqual([]);
    expect(openSlots(barber, "2026-12-16", 30, [], now, 1)).not.toEqual([]);
    expect(openSlots(barber, "2026-12-17", 30, [], now, 1)).toEqual([]);
  });
});
