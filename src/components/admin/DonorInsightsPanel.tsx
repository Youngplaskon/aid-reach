import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Copy, Loader2, MessageSquareText, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type Msg = { id: string; message: string; crisis_area: string | null; created_at: string; amount: number; currency: string };

const DonorInsightsPanel = () => {
  const { toast } = useToast();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    supabase
      .from("donations")
      .select("id,message,crisis_area,created_at,amount,currency")
      .not("message", "is", null)
      .order("created_at", { ascending: false })
      .limit(500)
      .then(({ data }) => setMsgs(((data ?? []) as Msg[]).filter((m) => m.message?.trim())));
  }, []);

  const visible = useMemo(() => {
    const q = filter.toLowerCase();
    return msgs.filter((m) => !q || m.message.toLowerCase().includes(q) || (m.crisis_area ?? "").toLowerCase().includes(q));
  }, [msgs, filter]);

  const toggle = (id: string) => {
    const s = new Set(selected);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelected(s);
  };
  const allVisible = visible.length > 0 && visible.every((m) => selected.has(m.id));
  const toggleAll = () => {
    const s = new Set(selected);
    visible.forEach((m) => (allVisible ? s.delete(m.id) : s.add(m.id)));
    setSelected(s);
  };

  const analyze = async () => {
    setLoading(true);
    setError("");
    const { data, error: fnError } = await supabase.functions.invoke("donor-insights", { body: { ids: [...selected] } });
    setLoading(false);
    if (fnError) {
      let msg = fnError.message;
      try {
        const body = await (fnError as { context?: Response }).context?.json();
        if (body?.error) msg = body.error;
      } catch { /* keep default */ }
      setError(msg);
      return;
    }
    setReport(data.report);
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><MessageSquareText className="w-5 h-5 text-primary" /> Donor Message Insights</CardTitle>
        <CardDescription>Select donor messages and Lovable AI will find recurring concerns and summarize the needs donors are asking for.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Input placeholder="Filter messages or crisis area…" value={filter} onChange={(e) => setFilter(e.target.value)} className="max-w-xs" />
          <Button variant="outline" size="sm" onClick={toggleAll} disabled={!visible.length}>
            {allVisible ? "Clear visible" : "Select visible"}
          </Button>
          <span className="text-sm text-muted-foreground">{selected.size} selected</span>
          <Button variant="donate" className="ml-auto" onClick={analyze} disabled={loading || !selected.size || selected.size > 300}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
            {loading ? "Analyzing…" : "Analyze Messages"}
          </Button>
        </div>
        {selected.size > 300 && <p className="text-sm text-destructive">Select up to 300 messages at a time.</p>}

        <div className="max-h-80 overflow-y-auto rounded-lg border border-border divide-y divide-border">
          {visible.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">No donor messages yet.</p>
          ) : visible.map((m) => (
            <label key={m.id} className="flex gap-3 p-3 cursor-pointer hover:bg-muted/40">
              <Checkbox checked={selected.has(m.id)} onCheckedChange={() => toggle(m.id)} className="mt-1" />
              <div className="min-w-0">
                <p className="text-sm text-foreground">{m.message}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {m.crisis_area ?? "Unspecified"} · {new Date(m.created_at).toLocaleDateString()} · {m.currency} {Number(m.amount).toFixed(2)}
                </p>
              </div>
            </label>
          ))}
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {report && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(report); toast({ title: "Summary copied" }); }}>
                <Copy className="w-4 h-4 mr-2" /> Copy
              </Button>
            </div>
            <div className="rounded-lg border border-border bg-background/60 p-6 text-sm leading-relaxed space-y-3 [&_h2]:text-xl [&_h2]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-1">
              <ReactMarkdown>{report}</ReactMarkdown>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DonorInsightsPanel;
