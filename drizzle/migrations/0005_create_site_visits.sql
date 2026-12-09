CREATE TABLE public.site_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country text, country_code text, region text, city text,
  path text NOT NULL DEFAULT '/', referrer text, user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.site_visits TO anon, authenticated;
GRANT SELECT ON public.site_visits TO authenticated;
GRANT ALL ON public.site_visits TO service_role;
ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone logs a visit" ON public.site_visits FOR INSERT TO anon, authenticated
WITH CHECK (length(path) <= 300 AND coalesce(length(country),0) <= 80 AND coalesce(length(country_code),0) <= 4
 AND coalesce(length(region),0) <= 120 AND coalesce(length(city),0) <= 120
 AND coalesce(length(referrer),0) <= 500 AND coalesce(length(user_agent),0) <= 400);
CREATE POLICY "Admins view visits" ON public.site_visits FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE INDEX site_visits_created_idx ON public.site_visits (created_at DESC);