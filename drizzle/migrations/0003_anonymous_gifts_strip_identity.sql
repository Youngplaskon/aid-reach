CREATE OR REPLACE FUNCTION public.strip_anonymous_donor()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.is_anonymous THEN
    NEW.donor_name := NULL;
    NEW.donor_email := NULL;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER donations_strip_anonymous BEFORE INSERT OR UPDATE ON public.donations
FOR EACH ROW EXECUTE FUNCTION public.strip_anonymous_donor();