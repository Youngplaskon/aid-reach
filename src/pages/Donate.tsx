import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Link, useNavigate } from "react-router-dom";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DonorIdentityFields, { emptyIdentity, identityPayload, type DonorIdentity } from "@/components/DonorIdentityFields";
import CryptoWalletPanel from "@/components/CryptoWalletPanel";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, DollarSign, Heart, LayoutDashboard, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const PRESETS = [25, 50, 100, 250, 500];
const NEEDS = ["Clothes", "Books", "Water", "Bread", "Food", "Other needs"];

const Donate = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [identity, setIdentity] = useState<DonorIdentity>(emptyIdentity);
  const [form, setForm] = useState({
    amount: "",
    currency: "USD",
    method: "bitcoin",
    crisisArea: "Gaza",
    need: "Food",
    reference: "",
    message: "",
  });
  const [split, setSplit] = useState(false);
  const [splits, setSplits] = useState<Record<string, string>>({});
  const allocations = NEEDS.map((c) => ({ category: c, amount: Math.round((parseFloat(splits[c] || "0") || 0) * 100) / 100 })).filter((a) => a.amount > 0);
  const splitTotal = allocations.reduce((t, a) => t + a.amount, 0);
  const [needText, setNeedText] = useState("");
  const [suggesting, setSuggesting] = useState(false);
  const [suggestion, setSuggestion] = useState<{ category: string; explanation: string } | null>(null);
  const [suggestError, setSuggestError] = useState("");

  const suggestNeed = async () => {
    setSuggesting(true);
    setSuggestError("");
    setSuggestion(null);
    const { data, error } = await supabase.functions.invoke("need-match", { body: { description: needText.trim() } });
    setSuggesting(false);
    if (error) {
      let msg = "Couldn't get a suggestion. Please pick a category yourself.";
      try {
        const body = await (error as { context?: Response }).context?.json();
        if (body?.error) msg = body.error;
      } catch { /* keep default */ }
      setSuggestError(msg);
      return;
    }
    setSuggestion(data);
    setForm((f) => ({ ...f, need: data.category }));
  };

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setChecking(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = split ? Math.round(splitTotal * 100) / 100 : parseFloat(form.amount);
    if (split && allocations.length < 1) {
      toast({ title: "Add an amount to at least one category", variant: "destructive" });
      return;
    }
    if (!amount || amount <= 0) {
      toast({ title: "Enter a valid amount", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from("donations").insert({
      ...identityPayload(user?.id ?? null, identity),
      amount,
      currency: form.currency,
      method: form.method,
      crisis_area: form.crisisArea,
      need_category: split ? (allocations.length > 1 ? "Split" : allocations[0].category) : form.need,
      allocations: split ? allocations : [{ category: form.need, amount }],
      reference: form.reference.trim() || null,
      message: form.message.trim() || null,
    });
    setSubmitting(false);

    if (error) {
      toast({ title: "Could not record your gift", description: error.message, variant: "destructive" });
      return;
    }

    toast({
      title: "Gift recorded",
      description: "Thank you! Send your crypto to the wallet shown on the home page.",
    });

    navigate(user ? "/dashboard" : "/");
  };

  return (
    <div className="min-h-screen bg-background mesh-bg">
      <div className="bg-gradient-hero text-primary-foreground py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-glow rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-primary-foreground/80 hover:text-primary-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 animate-fade-in">Make a Donation</h1>
          <p className="text-xl text-primary-foreground/90 max-w-2xl mx-auto animate-fade-in [animation-delay:200ms]">
            Every gift is recorded to your donor account so you can follow it from pledge to delivery.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <Card className="lg:col-span-2 glass-card border-2 border-border/50 shadow-depth">
            <CardHeader>
              <CardTitle className="text-2xl">Your Gift</CardTitle>
              <CardDescription>Choose an amount, then complete the payment.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-3">
                  <Label>Amount</Label>
                  <div className="flex flex-wrap gap-2">
                    {PRESETS.map((p) => (
                      <Button
                        key={p}
                        type="button"
                        variant={form.amount === String(p) ? "default" : "outline"}
                        onClick={() => setForm({ ...form, amount: String(p) })}
                      >
                        ${p}
                      </Button>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="number"
                        min="1"
                        step="0.01"
                        className="pl-9"
                        value={split ? splitTotal.toFixed(2) : form.amount}
                        onChange={(e) => setForm({ ...form, amount: e.target.value })}
                        disabled={split}
                        required={!split}
                      />
                    </div>
                    <Select value={form.currency} onValueChange={(v) => setForm({ ...form, currency: v })}>
                      <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <Label>What would you like to donate?</Label>
                    <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                      <Switch checked={split} onCheckedChange={setSplit} /> Split across categories
                    </label>
                  </div>
                  {split ? (
                    <div className="space-y-2">
                      {NEEDS.map((n) => (
                        <div key={n} className="flex items-center gap-3">
                          <span className="flex-1 text-sm text-foreground">{n === "Other needs" ? n : `Donate ${n.toLowerCase()}`}</span>
                          <div className="relative w-36">
                            <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              type="number" min="0" step="0.01" className="pl-9" placeholder="0"
                              aria-label={`Amount for ${n}`}
                              value={splits[n] ?? ""}
                              onChange={(e) => setSplits({ ...splits, [n]: e.target.value })}
                            />
                          </div>
                        </div>
                      ))}
                      <p className="text-sm font-semibold text-foreground text-right">Total: {form.currency} {splitTotal.toFixed(2)}</p>
                    </div>
                  ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {NEEDS.map((n) => (
                      <Button
                        key={n}
                        type="button"
                        variant={form.need === n ? "default" : "outline"}
                        onClick={() => setForm({ ...form, need: n })}
                      >
                        {n === "Other needs" ? n : `Donate ${n.toLowerCase()}`}
                      </Button>
                    ))}
                  </div>
                  )}
                  {!split && (
                  <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
                    <Label htmlFor="need-desc" className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-primary" /> Not sure? Describe the need you want to support
                    </Label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Input
                        id="need-desc"
                        value={needText}
                        maxLength={600}
                        onChange={(e) => setNeedText(e.target.value)}
                        placeholder="e.g. Kids in shelters need something warm for winter"
                      />
                      <Button type="button" variant="outline" onClick={suggestNeed} disabled={suggesting || needText.trim().length < 5}>
                        {suggesting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                        {suggesting ? "Thinking…" : "Suggest"}
                      </Button>
                    </div>
                    {suggestError && <p className="text-sm text-destructive">{suggestError}</p>}
                    {suggestion && (
                      <p className="text-sm text-foreground">
                        <span className="font-semibold">Suggested: {suggestion.category === "Other needs" ? "Other needs" : `Donate ${suggestion.category.toLowerCase()}`}.</span>{" "}
                        {suggestion.explanation} <span className="text-muted-foreground">(selected for you — change it anytime)</span>
                      </p>
                    )}
                  </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Payment method</Label>
                    <Select value={form.method} onValueChange={(v) => setForm({ ...form, method: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bitcoin">Bitcoin (BTC)</SelectItem>
                        <SelectItem value="ethereum">Ethereum (ETH)</SelectItem>
                        <SelectItem value="usdt">USDT (TRC20)</SelectItem>
                        <SelectItem value="xrp">XRP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Support</Label>
                    <Select value={form.crisisArea} onValueChange={(v) => setForm({ ...form, crisisArea: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Gaza">Gaza</SelectItem>
                        <SelectItem value="Ukraine">Ukraine</SelectItem>
                        <SelectItem value="Sudan">Sudan</SelectItem>
                        <SelectItem value="Where needed most">Where needed most</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reference">Payment reference (optional)</Label>
                  <Input
                    id="reference"
                    value={form.reference}
                    onChange={(e) => setForm({ ...form, reference: e.target.value })}
                    placeholder="Transaction hash"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Message (optional)</Label>
                  <Textarea
                    id="message"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Add a note of support..."
                    className="min-h-[100px]"
                  />
                </div>

                <DonorIdentityFields signedIn={!!user} value={identity} onChange={setIdentity} />

                <Button type="submit" variant="hero" size="lg" className="w-full" disabled={submitting || checking}>
                  <Heart className="w-4 h-4 mr-2" />
                  {submitting ? "Recording your gift..." : "Donate & Record Gift"}
                </Button>

              </form>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <CryptoWalletPanel />
            <Card className="glass-card border-2 border-border/50">
              <CardContent className="p-6 space-y-3">
                <ShieldCheck className="w-6 h-6 text-primary" />
                <h3 className="font-semibold text-foreground">Recorded & traceable</h3>
                <p className="text-sm text-muted-foreground">
                  Each gift gets a status — pending, confirmed, then delivered — visible in your dashboard.
                </p>
              </CardContent>
            </Card>
            <Button variant="outline" className="w-full" onClick={() => navigate("/dashboard")}>
              <LayoutDashboard className="w-4 h-4 mr-2" /> My Donations
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Donate;
