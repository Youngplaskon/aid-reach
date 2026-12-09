import { createClient } from "npm:@supabase/supabase-js@2";
import { createOpenAI } from "npm:@ai-sdk/openai";
import { streamText, APICallError } from "npm:ai";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-lovable-aig-run-id",
  "Access-Control-Expose-Headers": "X-Lovable-AIG-Run-ID",
};
const RUN = "X-Lovable-AIG-Run-ID";
const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, ...extra, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));
    const user = userData.user;
    if (!user) return json({ error: "Please sign in." }, 401);
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (!isAdmin) return json({ error: "Admins only." }, 403);

    const { from, to } = await req.json();
    if (!from || !to || isNaN(Date.parse(from)) || isNaN(Date.parse(to)) || from > to)
      return json({ error: "Choose a valid date range." }, 400);

    const { data: rows, error } = await supabase
      .from("donations")
      .select("amount,currency,method,crisis_area,status,created_at")
      .gte("created_at", `${from}T00:00:00Z`)
      .lte("created_at", `${to}T23:59:59.999Z`)
      .order("created_at");
    if (error) return json({ error: error.message }, 500);
    if (!rows?.length) return json({ error: "No donations in that date range." }, 404);

    // Pre-aggregate to keep the prompt small
    const by = (k: "method" | "crisis_area" | "status" | "currency") => {
      const m: Record<string, { count: number; total: number }> = {};
      for (const r of rows) {
        const key = String(r[k] ?? "unspecified");
        m[key] ??= { count: 0, total: 0 };
        m[key].count++; m[key].total += Number(r.amount);
      }
      return m;
    };
    const daily: Record<string, { count: number; total: number }> = {};
    for (const r of rows) {
      const d = r.created_at.slice(0, 10);
      daily[d] ??= { count: 0, total: 0 };
      daily[d].count++; daily[d].total += Number(r.amount);
    }
    const total = rows.reduce((s, r) => s + Number(r.amount), 0);
    const stats = {
      range: { from, to }, gifts: rows.length, total: Number(total.toFixed(2)),
      average: Number((total / rows.length).toFixed(2)),
      largest: Math.max(...rows.map((r) => Number(r.amount))),
      byCurrency: by("currency"), byMethod: by("method"), byCrisis: by("crisis_area"), byStatus: by("status"), daily,
    };

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return json({ error: "AI is not configured." }, 500);
    let runId = req.headers.get(RUN)?.trim() || undefined;
    const provider = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey,
      headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
      fetch: async (input, init) => {
        const h = new Headers(init?.headers);
        if (runId && !h.has(RUN)) h.set(RUN, runId);
        const res = await fetch(input, { ...init, headers: h });
        runId ??= res.headers.get(RUN)?.trim() || undefined;
        return res;
      },
    });

    const result = streamText({
      model: provider.responses("openai/gpt-6-astra"),
      abortSignal: req.signal,
      system:
        "You are a nonprofit fundraising analyst for Aid Reach, a humanitarian donation platform for Gaza, Ukraine and Sudan. Write a concise report in Markdown with these sections: ## Summary, ## Giving Trends, ## Breakdown (crisis areas, payment methods, statuses), ## Risks & Anomalies, ## Recommended Actions (3-6 numbered, specific, actionable items). Use only the provided figures; never invent data. Mention currency when totals mix currencies. Keep it under 500 words.",
      messages: [{ role: "user", content: `Donation statistics (JSON):\n${JSON.stringify(stats)}` }],
      providerOptions: {
        openai: {
          store: false, forceReasoning: true, reasoningEffort: "low",
          reasoningSummary: "auto", include: ["reasoning.encrypted_content"],
        },
      },
    });
    const report = await result.text;
    if (!report.trim()) return json({ error: "The AI did not return a report. Please try again later." }, 502);
    return json({ report, stats }, 200, runId ? { [RUN]: runId } : {});
  } catch (e) {
    if (req.signal.aborted) return json({ error: "Cancelled" }, 499);
    if (APICallError.isInstance(e)) {
      const s = e.statusCode ?? 500;
      const msg = s === 402 ? "AI credits are used up. Add credits in workspace billing to generate reports."
        : s === 429 ? "Too many requests right now. Please wait a moment and try again."
        : (() => { try { return JSON.parse(e.responseBody ?? "").error?.message ?? e.message; } catch { return e.message; } })();
      return json({ error: msg }, s);
    }
    console.error(e);
    return json({ error: e instanceof Error ? e.message : "Unexpected error" }, 500);
  }
});
