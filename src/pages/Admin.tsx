import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Download, Loader2, Plus, Save, ShieldCheck, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import AiReportPanel from "@/components/admin/AiReportPanel";
import DonorInsightsPanel from "@/components/admin/DonorInsightsPanel";
import VisitorReportPanel from "@/components/admin/VisitorReportPanel";

type Crisis = Tables<"crises">;
type Testimonial = Tables<"testimonials">;
type Faq = Tables<"faqs">;
type Donation = Tables<"donations">;
type Profile = Tables<"profiles">;

const splitLabel = (d: { need_category?: string | null; allocations?: unknown }) => {
  const a = Array.isArray(d.allocations) ? (d.allocations as { category: string; amount: number }[]) : [];
  if (a.length > 1) return a.map((x) => `${x.category} ${Number(x.amount).toFixed(2)}`).join(", ");
  return d.need_category ?? "";
};
const statusOptions = ["pending", "confirmed", "delivered", "cancelled"] as const;

const formatMoney = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currency || "USD" }).format(amount);

const Admin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [crises, setCrises] = useState<Crisis[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const donorLabel = (d: { user_id: string | null; is_anonymous: boolean; donor_name: string | null; donor_email: string | null }) =>
    d.is_anonymous ? "Anonymous" : d.user_id ? profiles[d.user_id]?.display_name ?? "Donor" : `Guest${d.donor_name ? ": " + d.donor_name : ""}${d.donor_email ? " (" + d.donor_email + ")" : ""}`;
  const [busy, setBusy] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [c, t, f, d, p] = await Promise.all([
      supabase.from("crises").select("*").order("sort_order"),
      supabase.from("testimonials").select("*").order("sort_order"),
      supabase.from("faqs").select("*").order("sort_order"),
      supabase.from("donations").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("*"),
    ]);
    setCrises(c.data ?? []);
    setTestimonials(t.data ?? []);
    setFaqs(f.data ?? []);
    setDonations(d.data ?? []);
    setProfiles(Object.fromEntries((p.data ?? []).map((row) => [row.id, row])));
  }, []);

  const [signedIn, setSignedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const checkAccess = useCallback(async () => {
    setChecking(true);
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setSignedIn(false);
      setIsAdmin(false);
      setChecking(false);
      return;
    }
    setSignedIn(true);
    const { data: roles } = await supabase
      .from("user_roles").select("role").eq("user_id", data.user.id).eq("role", "admin");
    const admin = (roles?.length ?? 0) > 0;
    setIsAdmin(admin);
    if (admin) await loadAll();
    setChecking(false);
  }, [loadAll]);

  useEffect(() => {
    checkAccess();
  }, [checkAccess]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoggingIn(false);
    if (error) return toast({ title: "Sign in failed", description: error.message, variant: "destructive" });
    setPassword("");
    await checkAccess();
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
    setSignedIn(false);
  };

  const exportCsv = () => {
    const esc = (v: unknown) => {
      let s = v == null ? "" : String(v);
      if (/^[=+\-@]/.test(s)) s = `'${s}`;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const header = ["Date", "Donor", "Phone", "Country", "Amount", "Currency", "Method", "Crisis Area", "Need", "Status", "Reference", "Message", "Donation ID"];
    const rows = donations.map((d) => {
      const p = d.user_id && !d.is_anonymous ? profiles[d.user_id] : undefined;
      return [new Date(d.created_at).toISOString(), donorLabel(d), p?.phone, p?.country, Number(d.amount).toFixed(2), d.currency, d.method, d.crisis_area, splitLabel(d), d.status, d.reference, d.message, d.id];
    });
    const csv = [header, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `donations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Export ready", description: `${donations.length} donations exported.` });
  };

  const save = async (table: "crises" | "testimonials" | "faqs", row: Record<string, unknown>, id: string) => {
    setBusy(id);
    const { error } = await supabase.from(table).update(row).eq("id", id);
    setBusy(null);
    toast(error ? { title: "Could not save", description: error.message, variant: "destructive" } : { title: "Saved" });
  };

  const remove = async (table: "crises" | "testimonials" | "faqs", id: string) => {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      toast({ title: "Could not delete", description: error.message, variant: "destructive" });
      return;
    }
    if (table === "crises") setCrises((p) => p.filter((r) => r.id !== id));
    if (table === "testimonials") setTestimonials((p) => p.filter((r) => r.id !== id));
    if (table === "faqs") setFaqs((p) => p.filter((r) => r.id !== id));
    toast({ title: "Deleted" });
  };

  const addCrisis = async () => {
    const slug = `crisis-${Date.now()}`;
    const { data, error } = await supabase.from("crises")
      .insert({ name: "New crisis area", slug, sort_order: crises.length + 1 }).select().single();
    if (error) return toast({ title: "Could not add", description: error.message, variant: "destructive" });
    setCrises((p) => [...p, data]);
  };

  const addTestimonial = async () => {
    const { data, error } = await supabase.from("testimonials")
      .insert({ author_name: "New voice", quote: "Their words here.", sort_order: testimonials.length + 1 }).select().single();
    if (error) return toast({ title: "Could not add", description: error.message, variant: "destructive" });
    setTestimonials((p) => [...p, data]);
  };

  const addFaq = async () => {
    const { data, error } = await supabase.from("faqs")
      .insert({ question: "New question?", answer: "The answer.", sort_order: faqs.length + 1 }).select().single();
    if (error) return toast({ title: "Could not add", description: error.message, variant: "destructive" });
    setFaqs((p) => [...p, data]);
  };

  const updateDonationStatus = async (id: string, status: Donation["status"]) => {
    setBusy(id);
    const { error } = await supabase.from("donations").update({ status }).eq("id", id);
    setBusy(null);
    if (error) return toast({ title: "Could not update", description: error.message, variant: "destructive" });
    setDonations((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
    toast({ title: `Gift marked ${status}` });
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background mesh-bg px-4">
        <Card className="glass-card w-full max-w-md">
          <CardHeader className="text-center">
            <ShieldCheck className="w-10 h-10 text-primary mx-auto mb-2" />
            <CardTitle className="text-2xl">Admin Login</CardTitle>
            <CardDescription>Sign in to manage the foundation's content and gifts.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={login} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-email">Email</Label>
                <Input id="admin-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-password">Password</Label>
                <Input id="admin-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button type="submit" variant="hero" className="w-full" disabled={loggingIn}>
                {loggingIn && <Loader2 className="w-4 h-4 mr-2 animate-spin" />} Sign in
              </Button>
              <Link to="/" className="block text-center text-sm text-muted-foreground hover:text-foreground">Back to Home</Link>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background px-4 text-center">
        <ShieldCheck className="w-10 h-10 text-primary" />
        <h1 className="text-2xl font-bold">Admins only</h1>
        <p className="text-muted-foreground">This account doesn't have admin access.</p>
        <div className="flex gap-3">
          <Button variant="hero" onClick={() => navigate("/dashboard")}>Go to my dashboard</Button>
          <Button variant="outline" onClick={logout}>Sign out</Button>
        </div>
      </div>
    );
  }

  const totalRaised = donations.filter((d) => d.status !== "cancelled").reduce((s, d) => s + Number(d.amount), 0);

  return (
    <div className="min-h-screen bg-background mesh-bg">
      <div className="relative overflow-hidden bg-gradient-hero text-primary-foreground pt-12 pb-28 grain">
        <div aria-hidden className="admin-orb w-72 h-72 -top-16 -right-10 bg-accent/40" />
        <div aria-hidden className="admin-orb w-96 h-96 top-10 -left-32 bg-primary-glow/40" style={{ animationDelay: "-3s" }} />
        <div aria-hidden className="admin-grid-floor" />
        <div className="container relative mx-auto px-4 max-w-6xl">
          <Link to="/" className="inline-flex items-center gap-2 text-primary-foreground/80 hover:text-primary-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <div className="flex items-center justify-between gap-4 mb-3">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gold-light mb-2">Aid Reach · Control Center</p>
              <h1 className="text-4xl md:text-6xl">Admin <span className="gold-text">Dashboard</span></h1>
            </div>
            <Button variant="outline" size="sm" onClick={logout} className="bg-primary-foreground/10 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/20 backdrop-blur">Sign out</Button>
          </div>
          <p className="text-primary-foreground/85 max-w-xl">Manage crisis areas, stories, questions and every recorded gift.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-20 relative max-w-6xl depth-3d">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
          {[
            { label: "Total Recorded", value: formatMoney(totalRaised, "USD"), accent: true },
            { label: "Gifts", value: String(donations.length) },
            { label: "Awaiting Confirmation", value: String(donations.filter((d) => d.status === "pending").length) },
          ].map((s) => (
            <div key={s.label} className="admin-stat tilt-3d glass-panel rounded-2xl p-6">
              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{s.label}</div>
              <div className={`font-display text-4xl ${s.accent ? "gold-text" : "text-foreground"}`}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="container mx-auto px-4 pb-16 max-w-6xl">
        <Tabs defaultValue="crises">
          <TabsList className="mb-8 flex-wrap h-auto glass-panel rounded-2xl p-1.5 gap-1">
            {[["crises","Crisis Areas"],["testimonials","Testimonials"],["faqs","FAQ"],["donations","Donations"],["reports","AI Reports"],["insights","Donor Insights"],["visitors","Visitors"]].map(([v,l]) => (
              <TabsTrigger key={v} value={v} className="rounded-xl px-4 py-2 data-[state=active]:bg-gradient-hope data-[state=active]:text-primary-foreground data-[state=active]:shadow-hope transition-all">{l}</TabsTrigger>
            ))}
          </TabsList>

          {/* CRISES */}
          <TabsContent value="crises" className="space-y-6">
            <Button variant="hero" onClick={addCrisis}><Plus className="w-4 h-4 mr-2" /> Add crisis area</Button>
            {crises.map((c, i) => (
              <Card key={c.id} className="glass-card">
                <CardHeader className="flex-row items-center justify-between gap-4 space-y-0">
                  <CardTitle className="text-xl">{c.name}</CardTitle>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={c.is_visible}
                        onCheckedChange={(v) => setCrises((p) => p.map((r, j) => (j === i ? { ...r, is_visible: v } : r)))}
                      />
                      <span className="text-sm text-muted-foreground">Visible</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => remove("crises", c.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input value={c.name} onChange={(e) => setCrises((p) => p.map((r, j) => (j === i ? { ...r, name: e.target.value } : r)))} />
                  </div>
                  <div className="space-y-2">
                    <Label>People affected</Label>
                    <Input value={c.population} onChange={(e) => setCrises((p) => p.map((r, j) => (j === i ? { ...r, population: e.target.value } : r)))} />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Description</Label>
                    <Textarea value={c.description} onChange={(e) => setCrises((p) => p.map((r, j) => (j === i ? { ...r, description: e.target.value } : r)))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Urgency</Label>
                    <Select value={c.urgency} onValueChange={(v) => setCrises((p) => p.map((r, j) => (j === i ? { ...r, urgency: v } : r)))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Critical">Critical</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Moderate">Moderate</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Need level</Label>
                    <Input value={c.need_level} onChange={(e) => setCrises((p) => p.map((r, j) => (j === i ? { ...r, need_level: e.target.value } : r)))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Raised</Label>
                    <Input type="number" value={c.raised} onChange={(e) => setCrises((p) => p.map((r, j) => (j === i ? { ...r, raised: Number(e.target.value) } : r)))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Goal</Label>
                    <Input type="number" value={c.goal} onChange={(e) => setCrises((p) => p.map((r, j) => (j === i ? { ...r, goal: Number(e.target.value) } : r)))} />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Priority needs (comma separated)</Label>
                    <Input
                      value={(c.needs ?? []).join(", ")}
                      onChange={(e) => setCrises((p) => p.map((r, j) => (j === i ? { ...r, needs: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) } : r)))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Display order</Label>
                    <Input type="number" value={c.sort_order} onChange={(e) => setCrises((p) => p.map((r, j) => (j === i ? { ...r, sort_order: Number(e.target.value) } : r)))} />
                  </div>
                  <div className="flex items-end">
                    <Button
                      variant="donate"
                      disabled={busy === c.id}
                      onClick={() => save("crises", {
                        name: c.name, description: c.description, urgency: c.urgency, need_level: c.need_level,
                        population: c.population, needs: c.needs, raised: c.raised, goal: c.goal,
                        sort_order: c.sort_order, is_visible: c.is_visible,
                      }, c.id)}
                    >
                      <Save className="w-4 h-4 mr-2" /> Save
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* TESTIMONIALS */}
          <TabsContent value="testimonials" className="space-y-6">
            <Button variant="hero" onClick={addTestimonial}><Plus className="w-4 h-4 mr-2" /> Add testimonial</Button>
            {testimonials.map((t, i) => (
              <Card key={t.id} className="glass-card">
                <CardHeader className="flex-row items-center justify-between gap-4 space-y-0">
                  <CardTitle className="text-lg">{t.author_name}</CardTitle>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Switch checked={t.is_visible} onCheckedChange={(v) => setTestimonials((p) => p.map((r, j) => (j === i ? { ...r, is_visible: v } : r)))} />
                      <span className="text-sm text-muted-foreground">Visible</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => remove("testimonials", t.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input value={t.author_name} onChange={(e) => setTestimonials((p) => p.map((r, j) => (j === i ? { ...r, author_name: e.target.value } : r)))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Input value={t.author_role ?? ""} onChange={(e) => setTestimonials((p) => p.map((r, j) => (j === i ? { ...r, author_role: e.target.value } : r)))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input value={t.location ?? ""} onChange={(e) => setTestimonials((p) => p.map((r, j) => (j === i ? { ...r, location: e.target.value } : r)))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Stars (1-5)</Label>
                    <Input type="number" min={1} max={5} value={t.rating} onChange={(e) => setTestimonials((p) => p.map((r, j) => (j === i ? { ...r, rating: Number(e.target.value) } : r)))} />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Quote</Label>
                    <Textarea rows={3} value={t.quote} onChange={(e) => setTestimonials((p) => p.map((r, j) => (j === i ? { ...r, quote: e.target.value } : r)))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Display order</Label>
                    <Input type="number" value={t.sort_order} onChange={(e) => setTestimonials((p) => p.map((r, j) => (j === i ? { ...r, sort_order: Number(e.target.value) } : r)))} />
                  </div>
                  <div className="flex items-end">
                    <Button variant="donate" disabled={busy === t.id} onClick={() => save("testimonials", {
                      author_name: t.author_name, author_role: t.author_role, location: t.location,
                      quote: t.quote, rating: t.rating, sort_order: t.sort_order, is_visible: t.is_visible,
                    }, t.id)}>
                      <Save className="w-4 h-4 mr-2" /> Save
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* FAQS */}
          <TabsContent value="faqs" className="space-y-6">
            <Button variant="hero" onClick={addFaq}><Plus className="w-4 h-4 mr-2" /> Add question</Button>
            {faqs.map((f, i) => (
              <Card key={f.id} className="glass-card">
                <CardHeader className="flex-row items-center justify-between gap-4 space-y-0">
                  <CardTitle className="text-base">{f.question}</CardTitle>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Switch checked={f.is_visible} onCheckedChange={(v) => setFaqs((p) => p.map((r, j) => (j === i ? { ...r, is_visible: v } : r)))} />
                      <span className="text-sm text-muted-foreground">Visible</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => remove("faqs", f.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Question</Label>
                    <Input value={f.question} onChange={(e) => setFaqs((p) => p.map((r, j) => (j === i ? { ...r, question: e.target.value } : r)))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Answer</Label>
                    <Textarea rows={4} value={f.answer} onChange={(e) => setFaqs((p) => p.map((r, j) => (j === i ? { ...r, answer: e.target.value } : r)))} />
                  </div>
                  <div className="flex items-end gap-4">
                    <div className="space-y-2 w-32">
                      <Label>Order</Label>
                      <Input type="number" value={f.sort_order} onChange={(e) => setFaqs((p) => p.map((r, j) => (j === i ? { ...r, sort_order: Number(e.target.value) } : r)))} />
                    </div>
                    <Button variant="donate" disabled={busy === f.id} onClick={() => save("faqs", {
                      question: f.question, answer: f.answer, sort_order: f.sort_order, is_visible: f.is_visible,
                    }, f.id)}>
                      <Save className="w-4 h-4 mr-2" /> Save
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* DONATIONS */}
          <TabsContent value="donations">
            <Card className="glass-card">
              <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4 space-y-0">
                <div className="space-y-1.5">
                  <CardTitle>All Donations</CardTitle>
                  <CardDescription>Newest first. Change a status and the donor's timeline updates.</CardDescription>
                </div>
                <Button variant="outline" disabled={donations.length === 0} onClick={exportCsv}>
                  <Download className="w-4 h-4 mr-2" /> Export CSV
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {donations.length === 0 && <p className="text-muted-foreground py-6 text-center">No gifts recorded yet.</p>}
                {donations.map((d) => (
                  <div key={d.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-4 last:border-0">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-semibold">{formatMoney(Number(d.amount), d.currency)}</span>
                        <Badge variant="outline">{d.method}</Badge>
                        {d.crisis_area && <span className="text-sm text-muted-foreground">{d.crisis_area}</span>}
                        {splitLabel(d) && <span className="text-sm text-muted-foreground">· {splitLabel(d)}</span>}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {donorLabel(d)} · {new Date(d.created_at).toLocaleString()}
                      </p>
                      {d.reference && <p className="text-xs font-mono text-muted-foreground break-all">Ref: {d.reference}</p>}
                    </div>
                    <div className="w-44">
                      <Select value={d.status} disabled={busy === d.id} onValueChange={(v) => updateDonationStatus(d.id, v as Donation["status"])}>
                        <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {statusOptions.map((s) => (
                            <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports">
            <AiReportPanel />
          </TabsContent>

          <TabsContent value="insights">
            <DonorInsightsPanel />
          </TabsContent>

          <TabsContent value="visitors">
            <VisitorReportPanel />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;
