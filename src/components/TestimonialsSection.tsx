import { useEffect, useState } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Quote, HeartHandshake } from "lucide-react";

type Item = {
  name: string;
  location: string;
  quote: string;
  role: string;
};

const demoTestimonials: Item[] = [
  {
    name: "Sample community supporter",
    role: "DEMO — illustrative example",
    location: "Sample content · not a real testimonial",
    quote: "I wanted to support families facing difficult circumstances, but I also wanted to understand how to help. The information on the site made the different ways to contribute easier to follow.",
  },
  {
    name: "Sample first-time donor",
    role: "DEMO — illustrative example",
    location: "Sample content · not a real testimonial",
    quote: "Even a small contribution can be a meaningful way to stand with people going through a hard time. I appreciate having a clear place to learn about the appeal and how to take part.",
  },
  {
    name: "Sample volunteer",
    role: "DEMO — illustrative example",
    location: "Sample content · not a real testimonial",
    quote: "Humanitarian support is about treating people with care and dignity. I hope more people take a moment to learn about the needs of families affected by crises and find a way to help.",
  },
];

const TestimonialsSection = () => {
  const { ref, isVisible } = useScrollReveal();
  const [testimonials, setTestimonials] = useState<Item[]>([]);

  useEffect(() => {
    let active = true;
    supabase
      .from("testimonials")
      .select("author_name, author_role, location, quote")
      .eq("is_visible", true)
      .order("sort_order")
      .then(({ data, error }) => {
        if (!active || error || !data) return;
        setTestimonials(
          data.map((t) => ({
            name: t.author_name,
            role: t.author_role ?? "Community voice",
            location: t.location ?? "",
            quote: t.quote,
          })),
        );
      });
    return () => {
      active = false;
    };
  }, []);

  const isDemo = testimonials.length === 0;
  const displayedTestimonials = isDemo ? demoTestimonials : testimonials;

  const renderReview = (t: Item, i: number, duplicate = false) => (
    <Card
      key={`${duplicate ? "duplicate-" : ""}${t.name}-${i}`}
      className="h-full w-[min(82vw,360px)] shrink-0 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm"
    >
      <CardContent className="flex h-full min-h-[290px] flex-col p-7">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <Quote className="h-8 w-8 text-primary/20" />
        </div>
        <Badge variant="outline" className="mb-4 w-fit text-xs">{t.role}</Badge>
        <blockquote className="flex-1 text-base leading-relaxed text-foreground">
          “{t.quote}”
        </blockquote>
        <div className="mt-7 border-t border-border pt-5">
          <p className="font-semibold text-foreground">{t.name}</p>
          {t.location && <p className="mt-1 text-xs text-muted-foreground">{t.location}</p>}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <section ref={ref} className="overflow-hidden bg-background py-20 md:py-24">
      <style>{`
        @keyframes testimonials-left {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes testimonials-right {
          from { transform: translateX(-50%); }
          to { transform: translateX(0); }
        }
        .testimonials-track {
          display: flex;
          width: max-content;
          will-change: transform;
        }
        .testimonials-track-left {
          animation: testimonials-left 58s linear infinite;
        }
        .testimonials-track-right {
          animation: testimonials-right 64s linear infinite;
        }
        .testimonials-slider:hover .testimonials-track,
        .testimonials-slider:focus-within .testimonials-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .testimonials-track { animation: none; }
        }
      `}</style>
      <div className="container mx-auto px-4">
        <div
          className="mb-14 text-center transition-all duration-700 md:mb-16"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(20px)",
          }}
        >
          <Badge className="mb-4 px-4 py-2 text-sm">Community voices</Badge>
          <h2 className="mb-5 text-3xl font-bold text-foreground md:text-5xl">
            Every story deserves to be heard
          </h2>
          <p className="mx-auto max-w-3xl text-lg text-muted-foreground md:text-xl">
            {isDemo
              ? "A few illustrative examples of the kinds of experiences our community may share. These are demo messages, not real donor or beneficiary reviews."
              : "Hear directly from people who have chosen to share their experiences with Aid Reach."}
          </p>
        </div>

        <div
          className="testimonials-slider space-y-6"
          role="region"
          aria-label={isDemo ? "Illustrative demo testimonials moving in alternating directions" : "Approved community testimonials moving in alternating directions"}
        >
          <div className="overflow-hidden">
            <div className="testimonials-track testimonials-track-left gap-6 py-2">
              <div className="flex shrink-0 gap-6">
                {displayedTestimonials.map((t, i) => renderReview(t, i))}
              </div>
              <div className="flex shrink-0 gap-6" aria-hidden="true">
                {displayedTestimonials.map((t, i) => renderReview(t, i, true))}
              </div>
            </div>
          </div>
          {displayedTestimonials.length > 1 && (
            <div className="overflow-hidden">
              <div className="testimonials-track testimonials-track-right gap-6 py-2">
                <div className="flex shrink-0 gap-6">
                  {[...displayedTestimonials].reverse().map((t, i) => renderReview(t, i, true))}
                </div>
                <div className="flex shrink-0 gap-6" aria-hidden="true">
                  {[...displayedTestimonials].reverse().map((t, i) => renderReview(t, i, true))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
