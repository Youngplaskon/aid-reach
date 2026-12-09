import { useEffect, useState } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Quote } from "lucide-react";

type Item = { name: string; location: string; quote: string; role: string; rating: number };

const fallbackTestimonials: Item[] = [
  {
    name: "Ahmad K.",
    location: "Gaza, Palestine",
    quote: "The aid arrived within 48 hours. My family received food packages and medical supplies when we needed them most. This platform saved lives.",
    role: "Aid Recipient",
    rating: 5,
  },
  {
    name: "Sarah M.",
    location: "London, UK",
    quote: "Finally, a transparent way to donate. I can track exactly where my crypto goes and see the real impact it makes on families in crisis zones.",
    role: "Donor",
    rating: 5,
  },
];

const TestimonialsSection = () => {
  const { ref, isVisible } = useScrollReveal();
  const [testimonials, setTestimonials] = useState<Item[]>(fallbackTestimonials);

  useEffect(() => {
    supabase
      .from("testimonials")
      .select("author_name, author_role, location, quote, rating")
      .eq("is_visible", true)
      .order("sort_order")
      .then(({ data }) => {
        if (data && data.length > 0) {
          setTestimonials(
            data.map((t) => ({
              name: t.author_name,
              role: t.author_role ?? "",
              location: t.location ?? "",
              quote: t.quote,
              rating: t.rating ?? 5,
            })),
          );
        }
      });
  }, []);


  return (
    <section ref={ref} className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div
          className="text-center mb-16 transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(20px)",
          }}
        >
          <Badge className="mb-4 text-sm px-4 py-2">Stories of Impact</Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Voices From the Ground
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Real stories from donors, recipients, and partners who trust our platform.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <Card
              key={t.name}
              className="relative overflow-hidden hover:shadow-compassion transition-all duration-500 hover:-translate-y-2 border-2 hover:border-primary/20"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(40px)",
                transitionDelay: `${i * 200}ms`,
                transitionDuration: "700ms",
              }}
            >
              <CardContent className="p-8">
                <Quote className="w-10 h-10 text-primary/20 mb-4" />
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-primary text-primary" />
                  ))}
                </div>
                <blockquote className="text-foreground mb-6 leading-relaxed italic">
                  "{t.quote}"
                </blockquote>
                <div className="border-t border-border pt-4">
                  <p className="font-semibold text-foreground">{t.name}</p>
                  <p className="text-sm text-muted-foreground">{t.location}</p>
                  <Badge variant="outline" className="mt-2 text-xs">{t.role}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
