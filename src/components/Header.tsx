import { Button } from "@/components/ui/button";
import helpingLogo from "@/assets/helping-logo.png";
import { Heart, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

const navLinks = [
  { href: "#home", label: "Home" },
  { href: "#crisis", label: "Crisis Areas" },
  { href: "/donate", label: "Donate" },
  { href: "#transparency", label: "Transparency" },
  { href: "/gallery", label: "Gallery" },
  { href: "/dashboard", label: "My Donations" },
  { href: "/contact", label: "Contact" },
];

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const { toast } = useToast();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);

      // Detect active section
      const sections = ["home", "crisis", "donate", "allocation", "transparency", "faq"];
      for (const id of sections.reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 120) {
          setActiveSection(id);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleDonateClick = () => {
    toast({
      title: "Redirecting to Donation",
      description: "Taking you to the crypto donation section.",
    });
    document.getElementById("donate")?.scrollIntoView({ behavior: "smooth" });
    setIsMenuOpen(false);
  };

  const isActive = (href: string) => {
    if (href.startsWith("/")) return false;
    return activeSection === href.replace("#", "");
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? "glass-panel border-b border-accent/20 py-2"
          : "bg-transparent py-4"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a href="#home" className="flex items-center gap-3 group">
            <img src={helpingLogo} alt="Aid Reach helping hands logo" width={816} height={816} className="w-12 h-12 group-hover:scale-110 transition-transform duration-300 object-contain" />
            <div>
              <h1 className="font-display text-2xl text-foreground tracking-tight">Aid <span className="gold-text">Reach</span></h1>
              <p className="text-xs text-muted-foreground font-medium hidden sm:block">
                Humanitarian relief and community support
              </p>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300 ${
                  isActive(link.href)
                    ? "text-primary bg-accent/10 ring-1 ring-accent/30"
                    : "text-foreground hover:text-primary hover:bg-primary/5"
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
                )}
              </a>
            ))}
          </nav>

          {/* CTA Button */}
          <div className="hidden lg:block">
            <Button variant="donate" size="lg" onClick={handleDonateClick} className="shadow-hope">
              Donate Now
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden relative w-10 h-10 flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <span className={`absolute transition-all duration-300 ${isMenuOpen ? "opacity-0 rotate-90" : "opacity-100 rotate-0"}`}>
              <Menu className="w-6 h-6 text-foreground" />
            </span>
            <span className={`absolute transition-all duration-300 ${isMenuOpen ? "opacity-100 rotate-0" : "opacity-0 -rotate-90"}`}>
              <X className="w-6 h-6 text-foreground" />
            </span>
          </button>
        </div>

        {/* Mobile Navigation */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-500 ease-in-out ${
            isMenuOpen ? "max-h-96 opacity-100 mt-4" : "max-h-0 opacity-0"
          }`}
        >
          <nav className="py-4 border-t border-border space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(link.href)
                    ? "text-primary bg-accent/10 ring-1 ring-accent/30"
                    : "text-foreground hover:text-primary hover:bg-primary/5"
                }`}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3">
              <Button variant="donate" size="lg" className="w-full shadow-hope" onClick={handleDonateClick}>
                Donate Now
              </Button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
