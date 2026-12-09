import { useEffect, useState } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

const fallbackFaqs = [
  {
    q: "How does cryptocurrency donation work?",
    a: "Simply select your preferred cryptocurrency, copy our verified wallet address, and send your donation. We convert it to local currency and distribute directly to families in crisis areas within 24-48 hours.",
  },
  {
    q: "Is my donation tax-deductible?",
    a: "We are working towards official nonprofit status. In the meantime, all donations are tracked on the blockchain for full transparency. Contact us for documentation regarding your specific tax jurisdiction.",
  },
  {
    q: "How do I know my money reaches the right people?",
    a: "Every transaction is recorded on the blockchain and publicly auditable. Our transparency dashboard shows real-time fund allocation, delivery status, and impact metrics for every donation.",
  },
];

const FAQSection = () => {
  const { ref, isVisible } = useScrollReveal();
  const [faqs, setFaqs] = useState(fallbackFaqs);

  useEffect(() => {
    supabase
      .from("faqs")
      .select("question, answer")
      .eq("is_visible", true)
      .order("sort_order")
      .then(({ data }) => {
        if (data && data.length > 0) {
          setFaqs(data.map((f) => ({ q: f.question, a: f.answer })));
        }
      });
  }, []);


  return (
    <section ref={ref} id="faq" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div
          className="text-center mb-16 transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(20px)",
          }}
        >
          <Badge className="mb-4 text-sm px-4 py-2">
            <HelpCircle className="w-4 h-4 mr-2" />
            FAQ
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Frequently Asked Questions
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Everything you need to know about donating crypto for humanitarian relief.
          </p>
        </div>

        {/* Accordion */}
        <div
          className="max-w-3xl mx-auto transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(30px)",
            transitionDelay: "200ms",
          }}
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, i) => (
              <AccordionItem
                key={i}
                value={`faq-${i}`}
                className="glass-card rounded-xl border px-6"
              >
                <AccordionTrigger className="text-left font-semibold text-foreground hover:text-primary py-5">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pb-5">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
