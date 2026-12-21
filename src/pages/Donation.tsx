import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DonorIdentityFields, { emptyIdentity, identityPayload, type DonorIdentity } from "@/components/DonorIdentityFields";
import CryptoWalletPanel from "@/components/CryptoWalletPanel";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Clock, DollarSign, Heart, Loader2, MapPin, ShieldCheck, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import gazaImage from "@/assets/gaza-hope.jpg";
import palestineFlag from "@/assets/flags/palestine-flag-real.jpg";
import ukraineFlag from "@/assets/flags/ukraine-flag-real.jpg";
import sudanFlag from "@/assets/flags/sudan-flag-real.jpg";

const flagBySlug: Record<string, string> = {
  gaza: palestineFlag,
  ukraine: ukraineFlag,
  sudan: sudanFlag,
};

type Crisis = {
  id: string;
  name: string;
  slug: string;
  description: string;
  urgency: string;
  needLevel: string;
  population: string;
  image: string;
  flag: string;
  needs: string[];
  raised: number;
  goal: number;
};

const fallbackCrises: Crisis[] = [
  {
    id: "gaza",
    name: "Gaza, Palestine",
    slug: "gaza",
    description: "Emergency aid for families affected by ongoing conflict",
    urgency: "Critical",
    needLevel: "Immediate",
    population: "2.3M people",
    image: gazaImage,
    flag: palestineFlag,
    needs: ["Medical supplies", "Food packages", "Clean water", "Emergency shelter"],
    raised: 2_400_000,
    goal: 5_000_000,
  },
  {
    id: "ukraine",
    name: "Ukraine",
    slug: "ukraine",
    description: "Support for displaced families and reconstruction efforts",
    urgency: "High",
    needLevel: "Ongoing",
    population: "44M people",
    image: gazaImage,
    flag: ukraineFlag,
    needs: ["Winter supplies", "Medical aid", "Housing", "Education"],
    raised: 1_800_000,
    goal: 3_000_000,
  },
  {
    id: "sudan",
    name: "Sudan",
    slug: "sudan",
    description: "Humanitarian crisis requiring immediate intervention",
    urgency: "Critical",
    needLevel: "Emergency",
    population: "46M people",
    image: gazaImage,
    flag: sudanFlag,
    needs: ["Food security", "Healthcare", "Clean water", "Protection"],
    raised: 890_000,
    goal: 2_000_000,
  },
];

const compact = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `$${Math.round(n / 1000)}K` : `$${n}`;

const PRESETS = [25, 50, 100, 250, 500];

const methodLabels: Record<string, string> = {
  bitcoin: "Bitcoin (BTC)",
  ethereum: "Ethereum (ETH)",
  usdt: "USDT (TRC20)",
  xrp: "XRP",
};

const Donation = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [crises, setCrises] = useState<Crisis[]>(fallbackCrises);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [identity, setIdentity] = useState<DonorIdentity>(emptyIdentity);
  const [activeCrisis, setActiveCrisis] = useState<Crisis | null>(null);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [method, setMethod] = useState("bitcoin");
  const [message, setMessage] = useState("");

  useEffect(() => {
    supabase
      .from("crises")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order")
      .then(({ data }) => {
        if (data && data.length > 0) {
          setCrises(
            data.map((c) => ({
              id: c.id,
              name: c.name,
              slug: c.slug,
              description: c.description,
              urgency: c.urgency,
              needLevel: c.need_level,
              population: c.population,
              image: c.image_url || gazaImage,
              flag: c.flag_url || flagBySlug[c.slug] || palestineFlag,
              needs: c.needs ?? [],
              raised: Number(c.raised),
              goal: Number(c.goal),
            })),
          );
        }
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });
  }, []);

  const openDonate = (crisis: Crisis) => {
    setActiveCrisis(crisis);
    setAmount("");
    setMessage("");
  };

  const handleDonate = async () => {
    if (!activeCrisis) return;
    const value = parseFloat(amount);
    if (!value || value <= 0) {
      toast({ title: "Enter a valid amount", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from("donations").insert({
      ...identityPayload(user?.id ?? null, identity),
      amount: Math.round(value * 100) / 100,
      currency,
      method,
      crisis_area: activeCrisis.name,
      need_category: "Other needs",
      allocations: [{ category: "Other needs", amount: Math.round(value * 100) / 100 }],
      message: message.trim() || null,
    });
    setSubmitting(false);

    if (error) {
      toast({ title: "Could not record your gift", description: error.message, variant: "destructive" });
      return;
    }

    setActiveCrisis(null);
    toast({
      title: "Gift recorded",
      description: `Thank you for supporting ${activeCrisis.name}. ${user ? "Track it in your dashboard." : ""}`,
    });
    navigate(user ? "/dashboard" : "/");
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "Critical": return "bg-destructive text-destructive-foreground";
      case "High": return "bg-accent text-accent-foreground";
      default: return "bg-primary text-primary-foreground";
    }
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
          <h1 className="text-4xl md:text-5xl font-bold mb-4 animate-fade-in">Donations</h1>
          <p className="text-xl text-primary-foreground/90 max-w-2xl mx-auto animate-fade-in [animation-delay:200ms]">
            Every crisis needs your help. Choose one below — your gift is recorded so you can follow it from pledge to delivery.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-12">
        <div className="max-w-3xl mx-auto mb-12"><CryptoWalletPanel /></div>
      </div>

      <div className="container mx-auto px-4 pb-16">
        {loading ? (
          <p className="text-muted-foreground text-center py-12">Loading crisis areas...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {crises.map((crisis) => {
              const progress = crisis.goal > 0 ? Math.min(100, Math.round((crisis.raised / crisis.goal) * 100)) : 0;
              return (
                <Card
                  key={crisis.id}
                  className="overflow-hidden hover:shadow-compassion transition-all duration-500 hover:-translate-y-2 border-2 hover:border-primary/20"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img src={crisis.image} alt={`Crisis in ${crisis.name}`} className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="absolute top-4 left-4">
                      <Badge className={getUrgencyColor(crisis.urgency)}>{crisis.urgency}</Badge>
                    </div>
                    <div className="absolute top-4 right-4">
                      <div className="bg-background/80 backdrop-blur-sm rounded-full p-2">
                        <MapPin className="w-4 h-4 text-foreground" />
                      </div>
                    </div>
                  </div>

                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <img src={crisis.flag} alt={`${crisis.name} flag`} className="w-8 h-6 object-cover rounded-sm border border-border/20" />
                      <CardTitle className="text-xl text-foreground">{crisis.name}</CardTitle>
                    </div>
                    <CardDescription>{crisis.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary" />
                        <span className="text-muted-foreground">{crisis.population}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-accent" />
                        <span className="text-muted-foreground">{crisis.needLevel}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Raised: {compact(crisis.raised)}</span>
                        <span className="text-muted-foreground">Goal: {compact(crisis.goal)}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                        <div className="bg-gradient-hope h-full rounded-full" style={{ width: `${progress}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground">{progress}% funded</p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-foreground">Priority Needs:</h4>
                      <div className="flex flex-wrap gap-1">
                        {crisis.needs.map((need, index) => (
                          <Badge key={index} variant="outline" className="text-xs">{need}</Badge>
                        ))}
                      </div>
                    </div>

                    <Button variant="donate" className="w-full" onClick={() => openDonate(crisis)}>
                      <Heart className="w-4 h-4 mr-2" />
                      Donate to {crisis.name}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={!!activeCrisis} onOpenChange={(open) => !open && setActiveCrisis(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Donate to {activeCrisis?.name}</DialogTitle>
            <DialogDescription>Your gift is recorded to your donor account so you can follow it from pledge to delivery.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-3">
              <Label>Amount</Label>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <Button key={p} type="button" variant={amount === String(p) ? "default" : "outline"} onClick={() => setAmount(String(p))}>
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
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                  />
                </div>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                    <SelectItem value="GBP">GBP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Payment method</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(methodLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="donation-message">Message (optional)</Label>
              <Textarea
                id="donation-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Add a note of support..."
                className="min-h-[80px]"
              />
            </div>

            <DonorIdentityFields signedIn={!!user} value={identity} onChange={setIdentity} />

            <Button variant="hero" size="lg" className="w-full" onClick={handleDonate} disabled={submitting}>
              {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Heart className="w-4 h-4 mr-2" />}
              {submitting ? "Recording your gift..." : "Donate & Record Gift"}
            </Button>

            <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              Send your crypto to the wallet shown on the home page.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Donation;
