import { Heart, Droplets, Stethoscope, Home, Utensils } from "lucide-react";

const supportAreas = [
  { icon: Utensils, title: "Food assistance", description: "Help families access essential food and nutrition." },
  { icon: Droplets, title: "Clean water", description: "Support access to safe drinking water and hygiene essentials." },
  { icon: Stethoscope, title: "Medical care", description: "Help meet urgent health needs and essential medical supplies." },
  { icon: Home, title: "Safe shelter", description: "Support families displaced from their homes and communities." },
];

const ImpactCounterSection = () => (
  <section className="py-20 bg-secondary text-secondary-foreground relative overflow-hidden">
    <div className="absolute inset-0 opacity-10" aria-hidden="true">
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-primary rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-accent rounded-full blur-3xl" />
    </div>
    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-3xl mx-auto text-center mb-12">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary mb-3">Where help matters</p>
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Meeting urgent human needs</h2>
        <p className="text-secondary-foreground/75 text-lg leading-relaxed">
          Humanitarian emergencies affect every part of daily life. Aid Reach highlights essential areas
          where support can help people protect their health, safety, and dignity.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {supportAreas.map(({ icon: Icon, title, description }) => (
          <article key={title} className="rounded-2xl border border-secondary-foreground/15 bg-secondary-foreground/5 p-6 transition-transform duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-5">
              <Icon className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">{title}</h3>
            <p className="text-sm leading-relaxed text-secondary-foreground/70">{description}</p>
          </article>
        ))}
      </div>
      <div className="mt-10 flex items-center justify-center gap-2 text-sm text-secondary-foreground/70">
        <Heart className="w-4 h-4 text-accent" />
        <span>Every contribution can be part of a wider response.</span>
      </div>
    </div>
  </section>
);

export default ImpactCounterSection;
