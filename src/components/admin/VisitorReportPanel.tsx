import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

const csvCell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

const VisitorReportPanel = () => {
  const { data = [], isLoading, error } = useQuery({
    queryKey: ["site_visits"],
    queryFn: async () => {
      const all: any[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await supabase.from("site_visits").select("*").order("created_at", { ascending: false }).range(from, from + 999);
        if (error) throw error;
        all.push(...data);
        if (data.length < 1000) break;
      }
      return all;
    },
  });

  const byCountry = useMemo(() => {
    const m = new Map<string, number>();
    data.forEach((v) => m.set(v.country || "Unknown", (m.get(v.country || "Unknown") ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [data]);

  const exportCsv = () => {
    const head = ["Date", "Country", "Region", "City", "Page", "Referrer", "Device"];
    const rows = data.map((v) => [new Date(v.created_at).toISOString(), v.country, v.region, v.city, v.path, v.referrer, v.user_agent].map(csvCell).join(","));
    const blob = new Blob(["\uFEFF" + [head.join(","), ...rows].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `visitors-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;
  if (error) return <p className="text-destructive">Could not load visitors.</p>;
  const max = byCountry[0]?.[1] ?? 1;

  return (
    <div className="space-y-6">
      <Card className="glass-card">
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4 space-y-0">
          <div className="space-y-1.5">
            <CardTitle>Visitors by country</CardTitle>
            <CardDescription>{data.length} visits recorded and kept. Admin pages are not counted.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={!data.length}><Download className="w-4 h-4 mr-2" /> Export CSV</Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {byCountry.length === 0 && <p className="text-muted-foreground text-sm">No visits yet.</p>}
          {byCountry.map(([c, n]) => (
            <div key={c}>
              <div className="flex justify-between text-sm mb-1"><span>{c}</span><span className="text-muted-foreground">{n}</span></div>
              <div className="h-2 rounded-full bg-muted overflow-hidden"><div className="h-full bg-gradient-hope" style={{ width: `${(n / max) * 100}%` }} /></div>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="glass-card">
        <CardHeader><CardTitle>Recent visits</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-muted-foreground"><th className="py-2 pr-4">Time</th><th className="pr-4">Location</th><th className="pr-4">Page</th><th>From</th></tr></thead>
            <tbody>
              {data.slice(0, 200).map((v) => (
                <tr key={v.id} className="border-t border-border">
                  <td className="py-2 pr-4 whitespace-nowrap">{new Date(v.created_at).toLocaleString()}</td>
                  <td className="pr-4">{[v.city, v.region, v.country].filter(Boolean).join(", ") || "Unknown"}</td>
                  <td className="pr-4">{v.path}</td>
                  <td className="truncate max-w-[200px]">{v.referrer ? new URL(v.referrer).hostname : "Direct"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};
export default VisitorReportPanel;
