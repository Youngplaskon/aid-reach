import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, CheckCircle2, Clock, Heart, LogOut, PackageCheck, Plus, ShieldCheck, XCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type Donation = Tables<"donations">;
type Profile = Tables<"profiles">;

const splitLabel = (d: { need_category?: string | null; allocations?: unknown }) => {
  const a = Array.isArray(d.allocations) ? (d.allocations as { category: string; amount: number }[]) : [];
  if (a.length > 1) return a.map((x) => `${x.category} ${Number(x.amount).toFixed(2)}`).join(", ");
  return d.need_category ?? "";
};
const statusMeta: Record<string, { label: string; icon: typeof Clock; className: string }> = {
  pending: { label: "Pending", icon: Clock, className: "bg-muted text-muted-foreground" },
  confirmed: { label: "Confirmed", icon: CheckCircle2, className: "bg-primary/15 text-primary" },
  delivered: { label: "Delivered", icon: PackageCheck, className: "bg-accent/20 text-accent-foreground" },
  cancelled: { label: "Cancelled", icon: XCircle, className: "bg-destructive/15 text-destructive" },
};

const methodLabels: Record<string, string> = {
  cashapp: "CashApp",
  bitcoin: "Bitcoin",
  ethereum: "Ethereum",
  usdt: "USDT (TRC20)",
  xrp: "XRP",
};

const formatMoney = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadData = useCallback(async (userId: string) => {
    const [{ data: prof }, { data: gifts, error }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("donations").select("*").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin"),
    ]);
    if (error) {
      toast({ title: "Could not load your donations", description: error.message, variant: "destructive" });
    }
    setProfile(prof ?? null);
    setDonations(gifts ?? []);
    setIsAdmin((roles?.length ?? 0) > 0);
    setLoading(false);
  }, [toast]);

  const updateStatus = async (id: string, status: Donation["status"]) => {
    setUpdatingId(id);
    const { error } = await supabase.from("donations").update({ status }).eq("id", id);
    setUpdatingId(null);
    if (error) {
      toast({ title: "Could not update status", description: error.message, variant: "destructive" });
      return;
    }
    setDonations((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
    toast({ title: `Gift marked as ${statusMeta[status]?.label ?? status}` });
  };

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
      if (!session) navigate("/auth", { replace: true });
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        navigate("/auth", { replace: true });
        return;
      }
      setUser(data.session.user);
      loadData(data.session.user.id);
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate, loadData]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/", { replace: true });
  };

  const total = donations
    .filter((d) => d.status !== "cancelled")
    .reduce((sum, d) => sum + Number(d.amount), 0);
  const delivered = donations.filter((d) => d.status === "delivered").length;

  return (
    <div className="min-h-screen bg-background mesh-bg">
      <div className="bg-gradient-hero text-primary-foreground py-14 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-glow rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <Link to="/" className="inline-flex items-center gap-2 text-primary-foreground/80 hover:text-primary-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                {profile?.display_name ? `Welcome, ${profile.display_name}` : "Your Donor Dashboard"}
              </h1>
              <p className="text-primary-foreground/90 flex items-center gap-2">
                {user?.email}
                {isAdmin && (
                  <Badge className="bg-accent/90 text-accent-foreground gap-1">
                    <ShieldCheck className="w-3 h-3" /> Admin
                  </Badge>
                )}
              </p>
            </div>
            <div className="flex gap-3">
              {isAdmin && (
                <Button variant="hero" onClick={() => navigate("/admin")}>
                  <ShieldCheck className="w-4 h-4 mr-2" /> Admin Panel
                </Button>
              )}
              <Button variant="donate" onClick={() => navigate("/donate")}>
                <Plus className="w-4 h-4 mr-2" /> New Donation
              </Button>
              <Button variant="outline" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-2" /> Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <Card className="tilt-3d glass-card text-center p-6">
            <div className="text-3xl font-bold text-primary mb-1">{formatMoney(total, "USD")}</div>
            <div className="text-sm text-muted-foreground">Total Given</div>
          </Card>
          <Card className="tilt-3d glass-card text-center p-6">
            <div className="text-3xl font-bold text-foreground mb-1">{donations.length}</div>
            <div className="text-sm text-muted-foreground">Gifts Recorded</div>
          </Card>
          <Card className="tilt-3d glass-card text-center p-6">
            <div className="text-3xl font-bold text-foreground mb-1">{delivered}</div>
            <div className="text-sm text-muted-foreground">Delivered to Families</div>
          </Card>
        </div>

        <Card className="glass-card border-2 border-border/50">
          <CardHeader>
            <CardTitle className="text-2xl">Gift History</CardTitle>
            <CardDescription>
              {isAdmin
                ? "All recorded gifts, newest first. Change a status to update the timeline instantly."
                : "Every donation you've made, newest first."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground py-8 text-center">Loading your gifts...</p>
            ) : donations.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <Heart className="w-10 h-10 text-primary mx-auto" />
                <p className="text-muted-foreground">You haven't recorded a gift yet.</p>
                <Button variant="hero" onClick={() => navigate("/donate")}>Make your first donation</Button>
              </div>
            ) : (
              <ol className="relative border-l border-border/70 ml-3 space-y-8">
                {donations.map((d) => {
                  const meta = statusMeta[d.status] ?? statusMeta.pending;
                  const Icon = meta.icon;
                  return (
                    <li key={d.id} className="ml-6">
                      <span className="absolute -left-3 flex items-center justify-center w-6 h-6 rounded-full bg-background ring-2 ring-primary/30">
                        <Icon className="w-3.5 h-3.5 text-primary" />
                      </span>
                      <div className="flex flex-wrap items-center gap-3 mb-1">
                        <span className="text-lg font-semibold text-foreground">
                          {formatMoney(Number(d.amount), d.currency)}
                        </span>
                        <Badge className={meta.className}>{meta.label}</Badge>
                        <span className="text-sm text-muted-foreground">
                          {methodLabels[d.method] ?? d.method}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {splitLabel(d) ? `${splitLabel(d)} · ` : ""}{d.crisis_area ? `Supporting ${d.crisis_area} · ` : ""}
                        {new Date(d.created_at).toLocaleString()}
                      </p>
                      {d.reference && (
                        <p className="text-xs text-muted-foreground font-mono mt-1 break-all">Ref: {d.reference}</p>
                      )}
                      {d.message && (
                        <p className="text-sm text-foreground/80 italic mt-2">"{d.message}"</p>
                      )}
                      {isAdmin && (
                        <div className="mt-3 max-w-[220px]">
                          <Select
                            value={d.status}
                            disabled={updatingId === d.id}
                            onValueChange={(v) => updateStatus(d.id, v as Donation["status"])}
                          >
                            <SelectTrigger className="h-9 text-sm">
                              <SelectValue placeholder="Update status" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(statusMeta).map(([value, s]) => (
                                <SelectItem key={value} value={value}>{s.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
