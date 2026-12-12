import { notifyOwner } from "@lovable.dev/email-js";

import { formatDay, openSlots, shopClock } from "./booking";
import { readSiteContent } from "./site.server";

export type BookingInput = {
  service: string;
  barberId: string;
  day: string;
  slot: string;
  name: string;
  phone: string;
  trap: string;
};
export type BookingResult = { ok: true } | { ok: false; error: string };

const admin = async () => (await import("@/integrations/supabase/client.server")).supabaseAdmin;

/** The start times already booked with that barber on that day. Holds no customer data. */
export async function takenSlots(barberId: string, day: string): Promise<string[]> {
  const { data, error } = await (await admin())
    .from("bookings")
    .select("slot")
    .eq("barber_id", barberId)
    .eq("day", day)
    .eq("status", "confirmed");
  if (error) {
    console.error("Could not read the taken slots", error);
    throw new Error("Não foi possível carregar os horários. Tente de novo.");
  }
  return data.map((row) => row.slot);
}

const GONE = "Esse horário não está mais disponível. Escolha outro.";

export async function bookSlot(input: BookingInput): Promise<BookingResult> {
  const content = await readSiteContent();
  if (!content.booking.enabled) return { ok: false, error: "O agendamento pelo site está desligado." };
  const barber = content.barbers.find((item) => item.id === input.barberId);
  const service = content.services.find((item) => item.name === input.service);
  if (!barber || !service) {
    return { ok: false, error: "Essa opção não está mais disponível. Atualize a página." };
  }

  const { slotMinutes, daysAhead } = content.booking;
  const taken = await takenSlots(barber.id, input.day);
  if (!openSlots(barber, input.day, slotMinutes, taken, shopClock(), daysAhead).includes(input.slot)) {
    return { ok: false, error: GONE };
  }

  const id = crypto.randomUUID();
  const { error } = await (await admin()).from("bookings").insert({
    id,
    barber_id: barber.id,
    barber_name: barber.name,
    service_name: service.name,
    service_price: service.price,
    day: input.day,
    slot: input.slot,
    customer_name: input.name,
    customer_phone: input.phone,
  });
  // The unique index refuses a second booking of the same barber, day and time
  if (error?.code === "23505") return { ok: false, error: GONE };
  if (error) {
    console.error("Could not store the booking", error);
    return { ok: false, error: "Não foi possível marcar o horário. Tente de novo." };
  }

  if (!input.trap) {
    const result = await notifyOwner(
      {
        subject: "Novo horário marcado pelo site",
        text: [
          `Serviço: ${service.name} (${service.price})`,
          `Barbeiro: ${barber.name}`,
          `Dia: ${formatDay(input.day)}`,
          `Horário: ${input.slot}`,
          `Cliente: ${input.name}`,
          `Telefone: ${input.phone}`,
        ].join("\n"),
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `booking-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
  }
  return { ok: true };
}

/** Caller must have verified the owner's session. */
export async function upcomingBookings() {
  const { data, error } = await (await admin())
    .from("bookings")
    .select("id, barber_name, service_name, service_price, day, slot, customer_name, customer_phone")
    .eq("status", "confirmed")
    .gte("day", shopClock().date)
    .order("day")
    .order("slot")
    .limit(300);
  if (error) {
    console.error("Could not list the bookings", error);
    throw new Error("Não foi possível carregar a agenda. Tente de novo.");
  }
  return data;
}

/** Caller must have verified the owner's session. */
export async function cancelBookingById(id: string) {
  const { error } = await (await admin()).from("bookings").update({ status: "cancelled" }).eq("id", id);
  if (error) {
    console.error("Could not cancel the booking", error);
    throw new Error("Não foi possível desmarcar. Tente de novo.");
  }
}
