import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import helpingLogo from "@/assets/helping-logo.png";
import { Heart, Mail, Twitter, Github, ExternalLink, ArrowUp, Copy, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const walletList = [
  { name: "Bitcoin (BTC)", address: "bc1qgwcsk7ejyq3u5747xa9r49lyn3a3dpk7e2xx26", icon: "₿", color: "text-orange-500" },
  { name: "Ethereum (ETH)", address: "0x88fd1a2E86C723f522d2e47BB725b4633A12cf20", icon: "Ξ", color: "text-blue-500" },
  { name: "USDT Tether (TRC20)", address: "TSThbFbqfViVxNSg9cnQ6taqSghH8p6kyc", icon: "₮", color: "text-green-500" },
  { name: "XRP", address: "rE5apkmMAn1WC5UEoVScT6kATnocbSqEzu", icon: "⊗", color: "text-blue-400" },
  { name: "BNB Smart Chain", address: "0x88fd1a2E86C723f522d2e47BB725b4633A12cf20", icon: "◆", color: "text-yellow-500" },
];

const Footer = () => {
  const { toast } = useToast();
  const [openWallet, setOpenWallet] = useState<string | null>(null);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const copyToClipboard = (address: string, cryptoName: string) => {
    navigator.clipboard.writeText(address);
    toast({
      title: "Address Copied!",
      description: `${cryptoName} wallet address copied to clipboard`,
    });
  };

  return (
    <footer className="bg-secondary text-secondary-foreground relative">
      {/* Back to Top */}
      <div className="absolute -top-6 left-1/2 -translate-x-1/2">
        <button
          onClick={scrollToTop}
          className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-hope hover:shadow-compassion hover:-translate-y-1 transition-all duration-300"
        >
          <ArrowUp className="w-5 h-5 text-primary-foreground" />
        </button>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src={helpingLogo} alt="Aid Reach helping hands logo" width={816} height={816} className="w-11 h-11 object-contain" />
              <div>
                <h3 className="text-xl font-bold">Aid Reach</h3>
                <p className="text-sm text-secondary-foreground/70">Crypto for Crisis Relief</p>
              </div>
            </div>
            <p className="text-secondary-foreground/80 text-sm leading-relaxed">
              Bridging the gap between cryptocurrency and humanitarian aid. 
              Your support can help strengthen relief efforts for families and communities facing crisis.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-semibold text-secondary-foreground">Quick Links</h4>
            <nav className="space-y-2">
              {["Home", "Crisis Areas", "Donate Crypto", "Transparency", "FAQ"].map((label) => (
                <a
                  key={label}
                  href={`#${label.toLowerCase().replace(/\s+/g, "")}`}
                  className="block text-secondary-foreground/70 hover:text-secondary-foreground hover:translate-x-1 transition-all duration-200 text-sm"
                >
                  {label}
                </a>
              ))}
            </nav>
          </div>

          {/* Crisis Areas */}
          <div className="space-y-4">
            <h4 className="font-semibold text-secondary-foreground">Crisis Areas</h4>
            <nav className="space-y-2">
              {["Gaza Relief", "Ukraine Aid", "Sudan Crisis", "All Crisis Areas"].map((label) => (
                <a
                  key={label}
                  href="#crisis"
                  className="block text-secondary-foreground/70 hover:text-secondary-foreground hover:translate-x-1 transition-all duration-200 text-sm"
                >
                  {label}
                </a>
              ))}
            </nav>
          </div>

          {/* Get Involved */}
          <div className="space-y-4">
            <h4 className="font-semibold text-secondary-foreground">Get Involved</h4>
            <div className="space-y-3">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-secondary-foreground border-secondary-foreground/20 hover:bg-secondary-foreground/10"
                onClick={() => (window.location.href = "/contact")}
              >
                <Mail className="w-4 h-4 mr-2" />
                Contact Us
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-secondary-foreground border-secondary-foreground/20 hover:bg-secondary-foreground/10"
                onClick={() => toast({ title: "Partnership Inquiry", description: "Contact us to discuss partnership opportunities." })}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Partner With Us
              </Button>
            </div>

            {/* Social */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-secondary-foreground">Follow Us</p>
              <div className="flex gap-2">
                {[
                  { icon: Twitter, label: "Twitter" },
                  { icon: Github, label: "GitHub" },
                  { icon: Mail, label: "Email" },
                ].map(({ icon: Icon, label }) => (
                  <Button
                    key={label}
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 border-secondary-foreground/20 hover:bg-secondary-foreground/10 hover:scale-110 transition-all duration-200"
                    onClick={() => toast({ title: `${label} Coming Soon`, description: `Follow us on ${label} for updates.` })}
                  >
                    <Icon className="w-4 h-4" />
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Donation Addresses */}
        <div className="border-t border-secondary-foreground/20 mt-12 pt-8">
          <div className="text-center mb-6">
            <h4 className="font-semibold text-secondary-foreground mb-4">Crypto Donation Addresses</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto text-sm">
              {walletList.map((crypto) => (
                <Dialog
                  key={crypto.name}
                  open={openWallet === crypto.name}
                  onOpenChange={(open) => setOpenWallet(open ? crypto.name : null)}
                >
                  <DialogTrigger asChild>
                    <button
                      className="bg-secondary-foreground/5 rounded-lg p-3 hover:bg-secondary-foreground/10 transition-colors text-left w-full group"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-secondary-foreground flex items-center gap-2">
                          <span className={`text-lg ${crypto.color}`}>{crypto.icon}</span>
                          {crypto.name}
                        </p>
                        <Eye className="w-4 h-4 text-secondary-foreground/50 group-hover:text-secondary-foreground transition-colors" />
                      </div>
                      <p className="text-xs text-secondary-foreground/50">
                        Click to reveal address
                      </p>
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <span className={`text-2xl ${crypto.color}`}>{crypto.icon}</span>
                        {crypto.name} Address
                      </DialogTitle>
                      <DialogDescription>
                        Verified donation wallet. Tap copy to use in your wallet app.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="flex gap-2 py-4">
                      <code className="flex-1 p-3 rounded-md bg-muted text-xs break-all">
                        {crypto.address}
                      </code>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(crypto.address, crypto.name)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => copyToClipboard(crypto.address, crypto.name)}
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Address
                    </Button>
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-secondary-foreground/20 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm text-secondary-foreground/70">
            © {new Date().getFullYear()} Aid Reach. All rights reserved. Supporting humanitarian relief with dignity and care.
          </div>
          <div className="flex gap-4 text-sm text-secondary-foreground/70">
            <a href="#privacy" className="hover:text-secondary-foreground transition-colors">Privacy Policy</a>
            <a href="#terms" className="hover:text-secondary-foreground transition-colors">Terms of Service</a>
            <a href="#security" className="hover:text-secondary-foreground transition-colors">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
