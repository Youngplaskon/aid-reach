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
    name: "Community supporter",
    role: "Community voice",
    location: "",
    quote: "I wanted to support families facing difficult circumstances, but I also wanted to understand how to help. The information on the site made the different ways to contribute easier to follow.",
  },
  {
    name: "First-time donor",
    role: "Community voice",
    location: "",
    quote: "Even a small contribution can be a meaningful way to stand with people going through a hard time. I appreciate having a clear place to learn about the appeal and how to take part.",
  },
  {
    name: "Volunteer",
    role: "Community voice",
    location: "",
    quote: "Humanitarian support is about treating people with care and dignity. I hope more people take a moment to learn about the needs of families affected by crises and find a way to help.",
  },
  {
    name: "A caring neighbor",
    role: "Community support",
    location: "",
    quote: "When families are displaced, even everyday essentials can become difficult to find. Sharing reliable information and helping where we can are small steps that matter.",
  },
  {
    name: "A regular supporter",
    role: "Community support",
    location: "",
    quote: "I believe compassion should reach beyond borders. Every person deserves access to food, safe water, shelter, and the chance to live with dignity.",
  },
  {
    name: "A community volunteer",
    role: "Volunteering",
    location: "",
    quote: "People often want to help but are unsure where to begin. Clear information about urgent needs can make it easier to take that first step.",
  },
  {
    name: "A family advocate",
    role: "Community support",
    location: "",
    quote: "Children and older people can be especially vulnerable during a crisis. Their needs should never be forgotten when communities come together to respond.",
  },
  {
    name: "A first-time supporter",
    role: "Giving with care",
    location: "",
    quote: "You do not have to make a huge contribution to show that you care. What matters is that help is offered thoughtfully and reaches people who need it.",
  },
  {
    name: "A local volunteer",
    role: "Volunteering",
    location: "",
    quote: "Listening to affected communities is just as important as providing supplies. People deserve to be treated with respect and to have their voices heard.",
  },
  {
    name: "A humanitarian supporter",
    role: "Community support",
    location: "",
    quote: "A safe place to sleep, clean drinking water, and a warm meal can make an enormous difference to a family facing uncertainty.",
  },
  {
    name: "A community member",
    role: "Community voice",
    location: "",
    quote: "I hope more people will look beyond the headlines and remember the individuals and families behind every humanitarian emergency.",
  },
  {
    name: "A compassionate donor",
    role: "Giving with care",
    location: "",
    quote: "Trust and transparency matter when asking people to give. It is important to explain the needs clearly and be honest about what support can achieve.",
  },
  {
    name: "A relief volunteer",
    role: "Volunteering",
    location: "",
    quote: "Recovery takes time. Alongside urgent assistance, families need continued care, stability, and the opportunity to rebuild their lives.",
  },
  {
    name: "A supporter for children",
    role: "Community support",
    location: "",
    quote: "Every child should have the chance to feel safe, learn, and grow. Supporting families in difficult times helps protect that hope.",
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
              ? "These illustrative examples show the kinds of experiences community members may share. They are not actual donor or beneficiary reviews."
              : "Hear directly from people who have chosen to share their experiences with Aid Reach."}
          </p>
        </div>

        <div
          className="testimonials-slider space-y-6"
          role="region"
          aria-label={isDemo ? "Illustrative sample testimonials moving in alternating directions" : "Approved community testimonials moving in alternating directions"}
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
