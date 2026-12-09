import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const Auth = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [signIn, setSignIn] = useState({ email: "", password: "" });
  const [signUp, setSignUp] = useState({ email: "", password: "", displayName: "", phone: "", country: "" });

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) navigate("/dashboard", { replace: true });
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate("/dashboard", { replace: true });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: signIn.email.trim(),
      password: signIn.password,
    });
    setLoading(false);
    if (error) {
      toast({ title: "Could not sign in", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Welcome back!" });
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signUp.password.length < 6) {
      toast({ title: "Password too short", description: "Use at least 6 characters.", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: signUp.email.trim(),
      password: signUp.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          display_name: signUp.displayName.trim(),
          phone: signUp.phone.trim(),
          country: signUp.country.trim(),
        },
      },
    });
    setLoading(false);
    if (error) {
      toast({ title: "Could not create account", description: error.message, variant: "destructive" });
      return;
    }
    if (!data.session) {
      toast({
        title: "Check your email",
        description: "Confirm your address to activate your donor account.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background mesh-bg flex flex-col">
      <div className="container mx-auto px-4 pt-8">
        <a href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </a>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md glass-card border-2 border-border/50 shadow-depth">
          <CardHeader className="text-center">
            <div className="w-12 h-12 bg-gradient-hope rounded-full flex items-center justify-center mx-auto mb-3 gold-ring">
              <Heart className="w-6 h-6 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">Donor Account</CardTitle>
            <CardDescription>Sign in to track your gifts and giving history.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="signin">
              <TabsList className="grid grid-cols-2 w-full mb-6">
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Create Account</TabsTrigger>
              </TabsList>

              <TabsContent value="signin">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="si-email">Email</Label>
                    <Input id="si-email" type="email" required value={signIn.email}
                      onChange={(e) => setSignIn({ ...signIn, email: e.target.value })} placeholder="you@example.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="si-password">Password</Label>
                    <Input id="si-password" type="password" required value={signIn.password}
                      onChange={(e) => setSignIn({ ...signIn, password: e.target.value })} placeholder="••••••••" />
                  </div>
                  <Button type="submit" variant="hero" className="w-full" size="lg" disabled={loading}>
                    {loading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="su-name">Full Name</Label>
                    <Input id="su-name" required value={signUp.displayName}
                      onChange={(e) => setSignUp({ ...signUp, displayName: e.target.value })} placeholder="Your name" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="su-email">Email</Label>
                    <Input id="su-email" type="email" required value={signUp.email}
                      onChange={(e) => setSignUp({ ...signUp, email: e.target.value })} placeholder="you@example.com" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="su-phone">Phone</Label>
                      <Input id="su-phone" type="tel" value={signUp.phone}
                        onChange={(e) => setSignUp({ ...signUp, phone: e.target.value })} placeholder="Optional" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="su-country">Country</Label>
                      <Input id="su-country" value={signUp.country}
                        onChange={(e) => setSignUp({ ...signUp, country: e.target.value })} placeholder="Optional" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="su-password">Password</Label>
                    <Input id="su-password" type="password" required minLength={6} value={signUp.password}
                      onChange={(e) => setSignUp({ ...signUp, password: e.target.value })} placeholder="At least 6 characters" />
                  </div>
                  <Button type="submit" variant="hero" className="w-full" size="lg" disabled={loading}>
                    {loading ? "Creating account..." : "Create Account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
