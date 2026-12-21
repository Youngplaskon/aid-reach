import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Zap, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAnimatedButton } from "@/hooks/useAnimatedButton";
import heroImage from "@/assets/hero-hands.jpg";

const HeroSection = () => {
  const { toast } = useToast();
  const donateButton = useAnimatedButton();
  const learnButton = useAnimatedButton();

  const handleStartDonating = async () => {
    await donateButton.handleClick(async () => {
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast({
        title: "Starting Donation Process",
        description: "Taking you to the donation options.",
      });
      document.getElementById('donate')?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const handleLearnMore = async () => {
    await learnButton.handleClick(async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast({
        title: "How It Works",
        description: "Explore our approach to humanitarian support and transparency.",
      });
      document.getElementById('transparency')?.scrollIntoView({ behavior: 'smooth' });
    });
  };
  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden depth-3d grain">
      {/* Background Image with layered depth overlays */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Helping hands reaching out in solidarity"
          className="w-full h-full object-cover scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background/95 via-background/80 to-background/70" />
        <div className="absolute inset-0 mesh-bg" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 container mx-auto px-4 pt-32 pb-20">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-left">
            <div className="inline-flex items-center gap-2 glass-panel text-primary px-4 py-2 rounded-full mb-6 gold-ring animate-fade-in">
              <Shield className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium tracking-wide uppercase">Humanitarian support, delivered with care</span>
            </div>
            <h1 className="text-5xl md:text-6xl xl:text-7xl text-foreground mb-6 leading-[1.05] animate-fade-in [animation-delay:200ms]">
              Help Families Facing <span className="gold-text">Humanitarian Crises</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed max-w-xl animate-fade-in [animation-delay:400ms]">
              When conflict, displacement, and disaster disrupt everyday life, families need food, safe water, medical care, and shelter. Your support helps advance relief for communities facing crisis.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mb-10 animate-fade-in [animation-delay:600ms]">
              <Button variant="hero" size="lg" className="text-lg px-8 py-6 hover-scale" onClick={handleStartDonating} loading={donateButton.isLoading} success={donateButton.isSuccess}>
                Support Emergency Relief
                {!donateButton.isLoading && !donateButton.isSuccess && <ArrowRight className="w-5 h-5 ml-2" />}
              </Button>
              <Button variant="outline" size="lg" className="text-lg px-8 py-6 hover-scale" onClick={handleLearnMore} loading={learnButton.isLoading} success={learnButton.isSuccess}>
                How Your Support Helps
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in [animation-delay:800ms]">
              {[{ I: Zap, t: "Global Giving" }, { I: Shield, t: "Clearer Reporting" }, { I: Globe, t: "Human Needs First" }].map(({ I, t }) => (
                <div key={t} className="flex items-center gap-3 glass-panel rounded-xl p-4 tilt-3d">
                  <I className="w-5 h-5 text-accent" />
                  <span className="text-foreground font-medium text-sm">{t}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Video */}
          <div className="relative animate-fade-in [animation-delay:400ms] [perspective:1600px]">
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-accent/30 via-primary/20 to-transparent blur-3xl" aria-hidden />
            <div className="hero-video-3d relative glass-panel gold-ring rounded-3xl p-3 shadow-2xl">
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-secondary">
                <iframe
                  title="Aid Reach relief video"
                  src="https://player.vimeo.com/video/1120355981?h=db77c8556c&autoplay=1&loop=1&muted=1&autopause=0&playsinline=1"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-0"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-3 pt-3 pb-1 text-sm">
                <span className="text-foreground font-medium">Relief in action</span>
                <span className="text-muted-foreground">Emergency relief · Community support</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating depth orbs */}
      <div className="absolute top-24 left-10 w-28 h-28 bg-accent/25 rounded-full blur-2xl animate-float" />
      <div className="absolute bottom-24 right-16 w-40 h-40 bg-primary/25 rounded-full blur-3xl animate-float [animation-delay:1.5s]" />
      <div className="absolute top-1/2 left-1/3 w-20 h-20 bg-gold-light/25 rounded-full blur-2xl animate-float [animation-delay:3s]" />
    </section>
  );
};

export default HeroSection;