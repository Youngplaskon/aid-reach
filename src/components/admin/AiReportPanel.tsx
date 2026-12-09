import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy, Download, Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const iso = (d: Date) => d.toISOString().slice(0, 10);

const AiReportPanel = () => {
  const { toast } = useToast();
  const today = new Date();
  const [from, setFrom] = useState(iso(new Date(today.getTime() - 30 * 864e5)));
  const [to, setTo] = useState(iso(today));
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState("");
  const [error, setError] = useState("");

  const preset = (days: number) => {
    setFrom(iso(new Date(Date.now() - days * 864e5)));
    setTo(iso(new Date()));
  };

  const generate = async () => {
    setLoading(true);
    setError("");
    const { data, error: fnError } = await supabase.functions.invoke("donation-report", { body: { from, to } });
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

  const download = () => {
    const url = URL.createObjectURL(new Blob([report], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `giving-report-${from}-to-${to}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary" /> AI Giving Report</CardTitle>
        <CardDescription>Pick a date range and Lovable AI will summarize giving trends and suggest next steps.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-2">
            <Label htmlFor="r-from">From</Label>
            <Input id="r-from" type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="r-to">To</Label>
            <Input id="r-to" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="flex gap-2">
            {[7, 30, 90].map((d) => (
              <Button key={d} type="button" variant="outline" size="sm" onClick={() => preset(d)}>{d}d</Button>
            ))}
          </div>
          <Button variant="donate" onClick={generate} disabled={loading || !from || !to || from > to}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
            {loading ? "Analyzing…" : "Generate Report"}
          </Button>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {report && (
          <div className="space-y-4">
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(report); toast({ title: "Report copied" }); }}>
                <Copy className="w-4 h-4 mr-2" /> Copy
              </Button>
              <Button variant="outline" size="sm" onClick={download}>
                <Download className="w-4 h-4 mr-2" /> Download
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

export default AiReportPanel;
