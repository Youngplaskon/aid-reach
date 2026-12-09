DROP POLICY "Admins view visits" ON public.site_visits;
CREATE POLICY "Admins view visits" ON public.site_visits FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin'::app_role)));