import { supabase } from "@/integrations/supabase/client";

/** Records one visit per page per browser session: location from a free IP lookup; the IP itself is never stored. */
let geo: Promise<{ country?: string; country_code?: string; region?: string; city?: string }> | null = null;

export function trackVisit(path: string) {
  if (path.startsWith("/admin")) return;
  const key = `visit:${path}`;
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch { /* ignore */ }
  geo ??= fetch("https://ipapi.co/json/")
    .then((r) => (r.ok ? r.json() : {}))
    .then((j: any) => ({ country: j.country_name, country_code: j.country_code, region: j.region, city: j.city }))
    .catch(() => ({}));
  geo.then((g) =>
    supabase.from("site_visits").insert({
      path: path.slice(0, 300),
      referrer: document.referrer ? document.referrer.slice(0, 500) : null,
      user_agent: navigator.userAgent.slice(0, 400),
      country: g.country?.slice(0, 80) ?? null,
      country_code: g.country_code?.slice(0, 4) ?? null,
      region: g.region?.slice(0, 120) ?? null,
      city: g.city?.slice(0, 120) ?? null,
    }),
  );
}
