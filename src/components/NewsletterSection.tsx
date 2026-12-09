import { useState } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, ArrowRight, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const NewsletterSection = () => {
  const { ref, isVisible } = useScrollReveal();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      toast({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }
    setIsSubscribed(true);
    toast({
      title: "Subscribed!",
      description: "You'll receive updates on our humanitarian efforts.",
    });
    setEmail("");
    setTimeout(() => setIsSubscribed(false), 4000);
  };

  return (
    <section
      ref={ref}
      className="py-20 bg-gradient-to-br from-primary/5 via-background to-secondary/5 relative overflow-hidden"
    >
      {/* Decorative */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-56 h-56 bg-accent/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div
          className="max-w-2xl mx-auto text-center transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(30px)",
          }}
        >
          <div className="w-16 h-16 bg-gradient-hope rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-hope">
            <Mail className="w-8 h-8 text-primary-foreground" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Stay Updated on Our Mission
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Get monthly updates on crisis areas, impact reports, and how your donations are making a difference.
          </p>

          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <Input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 h-12 text-base"
            />
            <Button
              type="submit"
              variant="hero"
              size="lg"
              className="h-12 px-6"
              disabled={isSubscribed}
            >
              {isSubscribed ? (
                <>
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Subscribed
                </>
              ) : (
                <>
                  Subscribe
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </form>
          <p className="text-xs text-muted-foreground mt-4">
            No spam. Unsubscribe anytime. Your email is never shared.
          </p>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;
