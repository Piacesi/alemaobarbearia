CREATE TABLE public.site_content (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_content TO anon, authenticated;
GRANT ALL ON public.site_content TO service_role;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read site content" ON public.site_content FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.site_content (id) VALUES (1);

CREATE TABLE public.admin_account (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  username text NOT NULL,
  password_salt text NOT NULL,
  password_hash text NOT NULL,
  password_changed boolean NOT NULL DEFAULT false,
  session_version integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.admin_account TO service_role;
ALTER TABLE public.admin_account ENABLE ROW LEVEL SECURITY;
INSERT INTO public.admin_account (id, username, password_salt, password_hash)
VALUES (1, 'alemão', 'e167f3e2b3eaa4426f5968b19125158b', 'b22febf1cc34722a3c232750e5955753e43ffe8688a63bd4257642efbd82d581');