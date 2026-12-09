ALTER TABLE public.donations ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.donations ADD COLUMN is_anonymous boolean NOT NULL DEFAULT false;
ALTER TABLE public.donations ADD COLUMN donor_name text;
ALTER TABLE public.donations ADD COLUMN donor_email text;
GRANT INSERT ON public.donations TO anon;
CREATE POLICY "Guests create anonymous donations" ON public.donations
  FOR INSERT TO anon, authenticated
  WITH CHECK (user_id IS NULL AND status = 'pending' AND amount > 0 AND amount < 1000000
    AND (donor_name IS NULL OR length(donor_name) <= 100)
    AND (donor_email IS NULL OR length(donor_email) <= 255)
    AND (message IS NULL OR length(message) <= 1000));