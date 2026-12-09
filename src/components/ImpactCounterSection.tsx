import { useScrollReveal, useCountUp } from "@/hooks/useScrollReveal";
import { Heart, Users, Globe, Clock } from "lucide-react";

const stats = [
  { icon: Heart, label: "Total Donated", value: 5200000, prefix: "$", suffix: "", format: true },
  { icon: Users, label: "Families Helped", value: 15432, prefix: "", suffix: "+", format: true },
  { icon: Globe, label: "Countries Reached", value: 12, prefix: "", suffix: "", format: false },
  { icon: Clock, label: "Avg Delivery", value: 24, prefix: "", suffix: "h", format: false },
];

const ImpactCounterSection = () => {
  const { ref, isVisible } = useScrollReveal({ threshold: 0.3 });

  return (
    <section ref={ref} className="py-16 bg-secondary text-secondary-foreground relative overflow-hidden">
      {/* Decorative bg */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-1/4 w-64 h-64 bg-primary rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-accent rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <StatItem key={stat.label} stat={stat} isVisible={isVisible} delay={i * 150} />
          ))}
        </div>
      </div>
    </section>
  );
};

const StatItem = ({ stat, isVisible, delay }: { stat: typeof stats[0]; isVisible: boolean; delay: number }) => {
  const count = useCountUp(stat.value, 2000, isVisible);
  const Icon = stat.icon;

  const formatted = stat.format
    ? stat.value >= 1000000
      ? `${stat.prefix}${(count / 1000000).toFixed(1)}M${stat.suffix}`
      : `${stat.prefix}${count.toLocaleString()}${stat.suffix}`
    : `${stat.prefix}${count}${stat.suffix}`;

  return (
    <div
      className="text-center transition-all duration-700"
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(30px)",
        transitionDelay: `${delay}ms`,
      }}
    >
      <Icon className="w-8 h-8 text-primary mx-auto mb-3" />
      <div className="text-3xl md:text-4xl font-bold mb-1 tracking-tight">{formatted}</div>
      <div className="text-sm text-secondary-foreground/70 font-medium uppercase tracking-wider">{stat.label}</div>
    </div>
  );
};

export default ImpactCounterSection;
