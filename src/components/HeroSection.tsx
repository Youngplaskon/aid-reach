import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Globe2, HeartHandshake, Droplets, Utensils, Stethoscope, House } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAnimatedButton } from "@/hooks/useAnimatedButton";
import heroImage from "@/assets/hero-hands.jpg";

const HeroSection = () => {
  const { toast } = useToast();
  const donateButton = useAnimatedButton();
  const learnButton = useAnimatedButton();

  const handleStartDonating = async () => {
    await donateButton.handleClick(async () => {
      document.getElementById("donate")?.scrollIntoView({ behavior: "smooth" });
      toast({ title: "Support humanitarian relief", description: "Choose a donation option and review the details before contributing." });
    });
  };

  const handleLearnMore = async () => {
    await learnButton.handleClick(async () => {
      document.getElementById("transparency")?.scrollIntoView({ behavior: "smooth" });
      toast({ title: "Our accountability approach", description: "See how Aid Reach communicates relief priorities and available reporting." });
    });
  };

  return (
    <section id="home" className="relative min-h-[92vh] flex items-center overflow-hidden depth-3d grain bg-background">
      <div className="absolute inset-0" aria-hidden="true">
        <img src={heroImage} alt="" className="w-full h-full object-cover opacity-25 scale-105" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/75" />
        <div className="absolute inset-0 mesh-bg" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
      </div>

      <div className="relative z-10 container mx-auto px-4 pt-32 pb-20">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[1.02fr_.98fr] gap-14 items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/80 backdrop-blur-md px-4 py-2 mb-7 shadow-sm">
              <HeartHandshake className="w-4 h-4 text-primary" />
              <span className="text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase text-foreground">Humanity first · Relief with dignity</span>
            </div>

            <h1 className="font-display text-5xl sm:text-6xl xl:text-7xl font-bold text-foreground leading-[1.02] tracking-tight mb-7">
              When life is disrupted, <span className="gold-text">compassion can reach further.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-9 max-w-xl">
              Aid Reach connects people who want to help with humanitarian priorities facing families affected by conflict, displacement, and disaster — from essential food and clean water to medical care and safe shelter.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-9">
              <Button variant="hero" size="lg" className="text-base sm:text-lg px-8 py-6 shadow-hope" onClick={handleStartDonating} loading={donateButton.isLoading} success={donateButton.isSuccess}>
                Support emergency relief
                {!donateButton.isLoading && !donateButton.isSuccess && <ArrowRight className="w-5 h-5 ml-2" />}
              </Button>
              <Button variant="outline" size="lg" className="text-base sm:text-lg px-8 py-6 bg-background/60 backdrop-blur" onClick={handleLearnMore} loading={learnButton.isLoading} success={learnButton.isSuccess}>
                Our accountability approach
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl">
              {[
                { icon: ShieldCheck, title: "Clear information", note: "Know what you support" },
                { icon: Globe2, title: "Human needs first", note: "Dignity in every response" },
                { icon: HeartHandshake, title: "Shared compassion", note: "People helping people" },
              ].map(({ icon: Icon, title, note }) => (
                <div key={title} className="rounded-2xl border border-border/70 bg-card/75 backdrop-blur-md p-4 shadow-sm">
                  <Icon className="w-5 h-5 text-primary mb-3" />
                  <p className="font-semibold text-sm text-foreground">{title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[610px] [perspective:1400px]">
            <div className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-primary/25 via-accent/20 to-transparent blur-3xl" aria-hidden="true" />
            <div className="hero-video-3d relative rounded-[2rem] border border-white/30 bg-card/70 p-3 sm:p-4 backdrop-blur-xl shadow-2xl">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.45rem] bg-secondary">
                <img src={heroImage} alt="Hands joined in a gesture of care and solidarity" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-transparent" />
                <div className="absolute top-5 left-5 rounded-full bg-white/15 border border-white/30 text-white backdrop-blur-md px-3 py-1.5 text-xs font-semibold tracking-wide">
                  A shared commitment to humanity
                </div>
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <p className="text-xs uppercase tracking-[0.22em] text-white/75 mb-2">Aid Reach Foundation</p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight max-w-sm">Help meet the needs that matter most.</h2>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2 p-2 sm:p-3">
                {[
                  { icon: Utensils, label: "Food" },
                  { icon: Droplets, label: "Water" },
                  { icon: Stethoscope, label: "Health" },
                  { icon: House, label: "Shelter" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-2 rounded-xl bg-background/80 py-3 text-center">
                    <Icon className="w-5 h-5 text-primary" />
                    <span className="text-[11px] sm:text-xs font-semibold text-foreground">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute -left-5 sm:-left-9 top-[22%] hidden sm:flex items-center gap-3 rounded-2xl border border-white/50 bg-card/90 backdrop-blur-xl p-3 shadow-xl animate-float">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><HeartHandshake className="w-5 h-5 text-primary" /></div>
              <div><p className="text-xs font-bold text-foreground">Care in action</p><p className="text-[11px] text-muted-foreground">People before numbers</p></div>
            </div>
            <div className="absolute -right-3 sm:-right-6 bottom-[18%] hidden sm:flex items-center gap-2 rounded-2xl border border-white/50 bg-card/90 backdrop-blur-xl px-4 py-3 shadow-xl [animation-delay:1.5s] animate-float">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <span className="text-xs font-semibold text-foreground">Accountability matters</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute top-28 right-[8%] w-40 h-40 rounded-full bg-primary/15 blur-3xl animate-float" aria-hidden="true" />
      <div className="absolute bottom-20 left-[4%] w-48 h-48 rounded-full bg-accent/15 blur-3xl animate-float [animation-delay:2s]" aria-hidden="true" />
    </section>
  );
};

export default HeroSection;
