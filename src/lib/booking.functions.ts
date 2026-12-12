import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";

import { requireAdmin } from "./admin-auth.server";
import { bookSlot, cancelBookingById, takenSlots, upcomingBookings } from "./booking.server";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const getTakenSlots = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ barberId: z.string().min(1).max(40), day }).parse(data))
  .handler(async ({ data }) => takenSlots(data.barberId, data.day));

export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        service: z.string().trim().min(1).max(40),
        barberId: z.string().min(1).max(40),
        day,
        slot: z.string().regex(/^\d{2}:\d{2}$/),
        name: z.string().trim().min(2).max(80),
        phone: z
          .string()
          .trim()
          .max(24)
          .refine((value) => {
            const digits = value.replace(/\D/g, "").length;
            return digits >= 10 && digits <= 13;
          }),
        trap: z.string().max(200).default(""),
      })
      .parse(data),
  )
  .handler(async ({ data }) => bookSlot(data));

export const listBookings = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "no-store");
  await requireAdmin();
  return upcomingBookings();
});

export const cancelBooking = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    await requireAdmin();
    await cancelBookingById(data.id);
    return { ok: true };
  });
