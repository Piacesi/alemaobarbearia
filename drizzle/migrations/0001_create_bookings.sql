CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  barber_id text NOT NULL,
  barber_name text NOT NULL,
  service_name text NOT NULL,
  service_price text NOT NULL DEFAULT '',
  day date NOT NULL,
  slot text NOT NULL CHECK (slot ~ '^[0-2][0-9]:[0-5][0-9]$'),
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX bookings_one_per_slot ON public.bookings (barber_id, day, slot) WHERE status = 'confirmed';
CREATE INDEX bookings_day_idx ON public.bookings (day);
GRANT ALL ON public.bookings TO service_role;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;