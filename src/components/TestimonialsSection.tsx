import { useEffect, useState } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Quote, HeartHandshake, Droplets, Utensils, Stethoscope, House, HandHeart } from "lucide-react";

type Item = {
  name: string;
  location: string;
  quote: string;
  role: string;
  icon?: typeof HeartHandshake;
};

const illustrativeStories: Item[] = [
  {
    name: "A parent seeking stability",
    location: "Illustrative humanitarian scenario",
    role: "Food and family essentials",
    icon: Utensils,
    quote: "When a family has been forced to leave home, the simplest things become urgent: a meal for the children, clean clothes, and the reassurance that tomorrow will bring another chance. Consistent support can help families protect their dignity while they rebuild.",
  },
  {
    name: "A community facing water shortages",
    location: "Illustrative humanitarian scenario",
    role: "Clean water and sanitation",
    icon: Droplets,
    quote: "Safe drinking water should never be a luxury. In an emergency, access to clean water affects health, safety, and every part of daily life. Supporting water access is one practical way to stand beside communities under pressure.",
  },
  {
    name: "A caregiver putting health first",
    location: "Illustrative humanitarian scenario",
    role: "Medical care and supplies",
    icon: Stethoscope,
    quote: "A minor illness can become frightening when clinics are difficult to reach and essential supplies are scarce. Timely medical assistance helps people seek care sooner and gives caregivers one less burden to carry alone.",
  },
  {
    name: "A family looking for shelter",
    location: "Illustrative humanitarian scenario",
    role: "Safe shelter and warmth",
    icon: House,
    quote: "Displacement can take away the feeling of safety that makes a place home. Temporary shelter, blankets, and basic household supplies can offer a measure of protection and help a family regain some routine.",
  },
  {
    name: "A donor choosing to stand with others",
    location: "Illustrative supporter perspective",
    role: "Community giving",
    icon: HeartHandshake,
    quote: "Giving is not about the size of one contribution. It is about recognizing that people facing hardship deserve care and respect. Clear information about needs and the use of donations helps supporters give with greater confidence.",
  },
  {
    name: "A volunteer committed to dignity",
    location: "Illustrative volunteer perspective",
    role: "Local community support",
    icon: HandHeart,
    quote: "Humanitarian support should begin by listening. Every community has its own priorities, strengths, and challenges. The most respectful response is one that works with people, protects their dignity, and focuses on the needs they identify.",
  },
];

const TestimonialsSection = () => {
  const { ref, isVisible } = useScrollReveal();
  const [testimonials, setTestimonials] = useState<Item[]>(illustrativeStories);
  const [hasVerifiedSubmissions, setHasVerifiedSubmissions] = useState(false);

  useEffect(() => {
    let active = true;
    supabase
      .from("testimonials")
      .select("author_name, author_role, location, quote, rating")
      .eq("is_visible", true)
      .order("sort_order")
      .then(({ data, error }) => {
        if (!active || error || !data || data.length === 0) return;
        setTestimonials(
          data.map((t) => ({
            name: t.author_name,
            role: t.author_role ?? "Community voice",
            location: t.location ?? "",
            quote: t.quote,
          })),
        );
        setHasVerifiedSubmissions(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section ref={ref} className="py-20 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div
          className="text-center mb-14 md:mb-16 transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(20px)",
          }}
        >
          <Badge className="mb-4 text-sm px-4 py-2">
            {hasVerifiedSubmissions ? "Community voices" : "Human stories"}
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-5">
            Every story deserves to be heard
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            Behind every humanitarian priority is a person, a family, and a community working toward a safer tomorrow.
          </p>
          {!hasVerifiedSubmissions && (
            <p className="text-xs text-muted-foreground max-w-2xl mx-auto mt-4">
              The stories below are illustrative examples of humanitarian experiences and supporter perspectives. They are not presented as real beneficiary testimonials or verified donor reviews.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {testimonials.map((t, i) => {
            const Icon = t.icon ?? HeartHandshake;
            return (
              <Card
                key={`${t.name}-${i}`}
                className="group relative h-full overflow-hidden rounded-2xl border border-border/70 bg-card transition-all duration-500 hover:-translate-y-1 hover:shadow-compassion hover:border-primary/30"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? "translateY(0)" : "translateY(28px)",
                  transitionDelay: `${i * 90}ms`,
                  transitionDuration: "650ms",
                }}
              >
                <CardContent className="flex h-full flex-col p-7 md:p-8">
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Quote className="h-8 w-8 text-primary/20" />
                  </div>
                  <Badge variant="outline" className="mb-4 w-fit text-xs">{t.role}</Badge>
                  <blockquote className="flex-1 text-base leading-relaxed text-foreground">
                    “{t.quote}”
                  </blockquote>
                  <div className="mt-7 border-t border-border pt-5">
                    <p className="font-semibold text-foreground">{t.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{t.location}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
