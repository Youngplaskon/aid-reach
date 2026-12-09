import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, MapPin, Users, Clock, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAnimatedButton } from "@/hooks/useAnimatedButton";
import { useScrollReveal } from "@/hooks/useScrollReveal";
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

type Area = {
  id: string;
  name: string;
  description: string;
  urgency: string;
  needLevel: string;
  population: string;
  image: string;
  flag: string;
  needs: string[];
  raised: string;
  goal: string;
  progress: number;
};

const compact = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `$${Math.round(n / 1000)}K` : `$${n}`;

const fallbackAreas: Area[] = [
  {
    id: "gaza",
    name: "Gaza, Palestine",
    description: "Emergency aid for families affected by ongoing conflict",
    urgency: "Critical",
    needLevel: "Immediate",
    population: "2.3M people",
    image: gazaImage,
    flag: palestineFlag,
    needs: ["Medical supplies", "Food packages", "Clean water", "Emergency shelter"],
    raised: "$2.4M",
    goal: "$5M",
    progress: 48,
  },
  {
    id: "ukraine",
    name: "Ukraine",
    description: "Support for displaced families and reconstruction efforts",
    urgency: "High",
    needLevel: "Ongoing",
    population: "44M people",
    image: gazaImage,
    flag: ukraineFlag,
    needs: ["Winter supplies", "Medical aid", "Housing", "Education"],
    raised: "$1.8M",
    goal: "$3M",
    progress: 60,
  },
  {
    id: "sudan",
    name: "Sudan",
    description: "Humanitarian crisis requiring immediate intervention",
    urgency: "Critical",
    needLevel: "Emergency",
    population: "46M people",
    image: gazaImage,
    flag: sudanFlag,
    needs: ["Food security", "Healthcare", "Clean water", "Protection"],
    raised: "$890K",
    goal: "$2M",
    progress: 45,
  },
];

const CrisisAreasSection = () => {
  const { toast } = useToast();
  const viewAllButton = useAnimatedButton();
  const { ref, isVisible } = useScrollReveal();
  const [crisisAreas, setCrisisAreas] = useState<Area[]>(fallbackAreas);

  useEffect(() => {
    supabase
      .from("crises")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order")
      .then(({ data }) => {
        if (data && data.length > 0) {
          setCrisisAreas(
            data.map((c) => ({
              id: c.slug,
              name: c.name,
              description: c.description,
              urgency: c.urgency,
              needLevel: c.need_level,
              population: c.population,
              image: c.image_url || gazaImage,
              flag: c.flag_url || flagBySlug[c.slug] || palestineFlag,
              needs: c.needs ?? [],
              raised: compact(Number(c.raised)),
              goal: compact(Number(c.goal)),
              progress: Number(c.goal) > 0 ? Math.min(100, Math.round((Number(c.raised) / Number(c.goal)) * 100)) : 0,
            })),
          );
        }
      });
  }, []);

  const handleDonateClick = (area: Area) => {
    toast({
      title: `Redirecting to ${area.name} Donation`,
      description: "Taking you to the crypto donation section for this crisis area.",
    });
    document.getElementById('donate')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleViewAllCrises = async () => {
    await viewAllButton.handleClick(async () => {
      await new Promise(resolve => setTimeout(resolve, 1200));
      toast({
        title: "All Crisis Areas",
        description: "Showing all active humanitarian crises requiring immediate assistance.",
      });
    });
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "Critical": return "bg-destructive text-destructive-foreground";
      case "High": return "bg-accent text-accent-foreground";
      default: return "bg-primary text-primary-foreground";
    }
  };

  return (
    <section id="crisis" ref={ref} className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div
          className="text-center mb-16 transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(20px)",
          }}
        >
          <Badge className="mb-4 text-sm px-4 py-2">Crisis Response</Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Active Crisis Areas
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            These regions require immediate humanitarian support. Your cryptocurrency donations 
            provide direct relief to families in need.
          </p>
        </div>

        {/* Crisis Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {crisisAreas.map((area, i) => (
            <Card
              key={area.id}
              className="overflow-hidden hover:shadow-compassion transition-all duration-500 hover:-translate-y-2 border-2 hover:border-primary/20"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(40px)",
                transitionDelay: `${i * 200}ms`,
                transitionDuration: "700ms",
              }}
            >
              <div className="relative h-48 overflow-hidden">
                <img src={area.image} alt={`Crisis in ${area.name}`} className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute top-4 left-4">
                  <Badge className={getUrgencyColor(area.urgency)}>{area.urgency}</Badge>
                </div>
                <div className="absolute top-4 right-4">
                  <div className="bg-background/80 backdrop-blur-sm rounded-full p-2">
                    <MapPin className="w-4 h-4 text-foreground" />
                  </div>
                </div>
              </div>

              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <img src={area.flag} alt={`${area.name} flag`} className="w-8 h-6 object-cover rounded-sm border border-border/20" />
                  <CardTitle className="text-xl text-foreground">{area.name}</CardTitle>
                </div>
                <CardDescription>{area.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    <span className="text-muted-foreground">{area.population}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-accent" />
                    <span className="text-muted-foreground">{area.needLevel}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Raised: {area.raised}</span>
                    <span className="text-muted-foreground">Goal: {area.goal}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-gradient-hope h-full rounded-full transition-all duration-1000 ease-out"
                      style={{
                        width: isVisible ? `${area.progress}%` : "0%"
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-foreground">Priority Needs:</h4>
                  <div className="flex flex-wrap gap-1">
                    {area.needs.map((need, index) => (
                      <Badge key={index} variant="outline" className="text-xs">{need}</Badge>
                    ))}
                  </div>
                </div>

                <Button 
                  variant={area.urgency === "Critical" ? "urgent" : "donate"} 
                  className="w-full"
                  onClick={() => handleDonateClick(area)}
                >
                  <Heart className="w-4 h-4 mr-2" />
                  Donate to {area.name}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA */}
        <div
          className="text-center mt-12 transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(20px)",
            transitionDelay: "800ms",
          }}
        >
          <p className="text-muted-foreground mb-6">
            Every donation, no matter the size, makes a real difference in someone's life.
          </p>
          <Button variant="hero" size="lg" className="shadow-hope hover:shadow-compassion" onClick={handleViewAllCrises} loading={viewAllButton.isLoading} success={viewAllButton.isSuccess}>
            {!viewAllButton.isLoading && !viewAllButton.isSuccess && <ExternalLink className="w-4 h-4 mr-2" />}
            View All Crisis Areas
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CrisisAreasSection;
