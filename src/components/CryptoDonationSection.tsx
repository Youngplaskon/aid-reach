import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Copy, Bitcoin, Zap, Shield, QrCode, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Label } from "@/components/ui/label";
import DonorIdentityFields, { emptyIdentity, identityPayload, type DonorIdentity } from "@/components/DonorIdentityFields";
import { useToast } from "@/hooks/use-toast";
import cryptoImage from "@/assets/crypto-donation.jpg";

const CryptoDonationSection = () => {
  const { toast } = useToast();
  const [selectedCrypto, setSelectedCrypto] = useState("bitcoin");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [giftAmount, setGiftAmount] = useState("");
  const [identity, setIdentity] = useState<DonorIdentity>(emptyIdentity);
  const [recording, setRecording] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id ?? null));
  }, []);

  const recordGift = async () => {
    const value = Math.round(parseFloat(giftAmount) * 100) / 100;
    if (!value || value <= 0) {
      toast({ title: "Enter the amount you sent", variant: "destructive" });
      return;
    }
    setRecording(true);
    const { error } = await supabase.from("donations").insert({
      ...identityPayload(userId, identity),
      amount: value,
      currency: "USD",
      method: selectedCrypto,
      need_category: "Other needs",
      allocations: [{ category: "Other needs", amount: value }],
    });
    setRecording(false);
    if (error) {
      toast({ title: "Could not record your gift", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Gift recorded", description: "Thank you for your support!" });
    setGiftAmount("");
    setIdentity(emptyIdentity);
    setDialogOpen(false);
  };

  const walletAddresses = {
    bitcoin: {
      name: "Bitcoin (BTC)",
      network: "Bitcoin Network",
      address: "bc1qgwcsk7ejyq3u5747xa9r49lyn3a3dpk7e2xx26",
      icon: "₿",
      color: "text-orange-500"
    },
    ethereum: {
      name: "Ethereum (ETH)",
      network: "Ethereum Mainnet",
      address: "0x88fd1a2E86C723f522d2e47BB725b4633A12cf20",
      icon: "Ξ",
      color: "text-blue-500"
    },
    usdt: {
      name: "USDT Tether",
      network: "TRC20",
      address: "TSThbFbqfViVxNSg9cnQ6taqSghH8p6kyc",
      icon: "₮",
      color: "text-green-500"
    },
    xrp: {
      name: "XRP",
      network: "XRP Ledger",
      address: "rE5apkmMAn1WC5UEoVScT6kATnocbSqEzu",
      icon: "⊗",
      color: "text-blue-400"
    },
    bnb: {
      name: "BNB",
      network: "Smart Chain",
      address: "0x88fd1a2E86C723f522d2e47BB725b4633A12cf20",
      icon: "◆",
      color: "text-yellow-500"
    }
  };

  const copyToClipboard = (address: string, cryptoName: string) => {
    navigator.clipboard.writeText(address);
    toast({
      title: "Address Copied!",
      description: `${cryptoName} wallet address copied to clipboard`,
    });
  };

  const selectedWallet = walletAddresses[selectedCrypto as keyof typeof walletAddresses];

  return (
    <section id="donate" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge className="mb-4 text-sm px-4 py-2 bg-gradient-hope text-primary-foreground">
            Cryptocurrency Donations
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Donate Crypto for Immediate Impact
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Send cryptocurrency directly to crisis areas. Your donations are converted to local currency 
            and distributed to families within 24-48 hours.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Donation Interface */}
          <div className="space-y-6">
            <Card className="tilt-3d overflow-hidden shadow-hope border-2 border-primary/10">
              <CardHeader className="bg-gradient-to-r from-primary/5 to-primary-glow/5">
                <CardTitle className="flex items-center gap-3 text-foreground">
                  <div className="w-10 h-10 bg-gradient-hope rounded-full flex items-center justify-center">
                    <Bitcoin className="w-6 h-6 text-primary-foreground" />
                  </div>
                  Quick Crypto Donation
                </CardTitle>
                <CardDescription>
                  Select your preferred cryptocurrency and send directly to our verified wallets
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6 space-y-6">
                {/* Crypto Selection */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-foreground">Select Cryptocurrency:</label>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(walletAddresses).map(([key, crypto]) => (
                      <Button
                        key={key}
                        variant={selectedCrypto === key ? "default" : "outline"}
                        className="justify-start h-auto p-4 relative group"
                        onClick={() => setSelectedCrypto(key)}
                      >
                        <span className={`text-2xl mr-3 ${crypto.color}`}>
                          {crypto.icon}
                        </span>
                        <div className="text-left flex-1">
                          <div className="font-medium">{crypto.name}</div>
                          <div className="text-xs text-muted-foreground">{crypto.network}</div>
                        </div>
                        <button
                          type="button"
                          className="absolute top-2 right-2 p-1.5 rounded-md hover:bg-primary/10 text-muted-foreground hover:text-foreground transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(crypto.address, crypto.name);
                          }}
                          title={`Copy ${crypto.name} address`}
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Hidden Wallet Address — Revealed via Dialog */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-foreground">
                    {selectedWallet.name} Wallet Address:
                  </label>
                  <div className="flex items-center gap-2 p-3 rounded-lg border border-dashed border-border bg-muted/30">
                    <span className="text-sm text-muted-foreground flex-1 truncate">
                      ••••••••••••••••••••••••••
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(selectedWallet.address, selectedWallet.name)}
                      title="Copy address"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-2" />
                          Show Address
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <span className={`text-2xl ${selectedWallet.color}`}>
                              {selectedWallet.icon}
                            </span>
                            {selectedWallet.name} Address
                          </DialogTitle>
                          <DialogDescription>
                            Network: {selectedWallet.network}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="flex gap-2">
                            <Input
                              value={selectedWallet.address}
                              readOnly
                              className="font-mono text-sm"
                            />
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => copyToClipboard(selectedWallet.address, selectedWallet.name)}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                          </div>
                          <div className="flex flex-col items-center gap-2">
                            <img
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(selectedWallet.address)}`}
                              alt={`${selectedWallet.name} QR code`}
                              className="w-40 h-40 rounded-lg border border-border"
                            />
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <QrCode className="w-3 h-3" />
                              Scan to donate {selectedWallet.name}
                            </p>
                          </div>
                        </div>
                        <Button 
                          variant="crypto" 
                          className="w-full" 
                          size="lg"
                          onClick={() => {
                            copyToClipboard(selectedWallet.address, selectedWallet.name);
                          }}
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          Copy {selectedWallet.name} Address
                        </Button>
                        <div className="space-y-3 border-t border-border pt-4">
                          <p className="text-sm font-medium text-foreground">Sent your gift? Record it — no account needed.</p>
                          <div className="space-y-1">
                            <Label htmlFor="wallet-gift-amount">Amount sent (USD)</Label>
                            <Input id="wallet-gift-amount" type="number" min="1" step="0.01" value={giftAmount} onChange={(e) => setGiftAmount(e.target.value)} placeholder="50" />
                          </div>
                          <DonorIdentityFields signedIn={!!userId} value={identity} onChange={setIdentity} />
                          <Button variant="hero" className="w-full" onClick={recordGift} disabled={recording}>
                            {recording ? "Recording..." : "Record my gift"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Network: {selectedWallet.network}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Button 
                    variant="crypto" 
                    className="w-full" 
                    size="lg"
                    onClick={() => setDialogOpen(true)}
                  >
                    <span className={`text-lg mr-2 ${selectedWallet.color}`}>
                      {selectedWallet.icon}
                    </span>
                    Send {selectedWallet.name}
                  </Button>
                  <Button
                    variant="outline" 
                    className="w-full"
                    onClick={() => setDialogOpen(true)}
                  >
                    <QrCode className="w-4 h-4 mr-2" />
                    Generate QR Code
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Security Notice */}
            <Card className="tilt-3d border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-primary mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-foreground mb-1">Verified Secure Wallets</p>
                    <p className="text-muted-foreground">
                      All wallet addresses are verified and monitored 24/7. Your donations are tracked 
                      transparently on the blockchain.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Impact Visualization */}
          <div className="space-y-6">
            {/* Hero Image */}
            <div className="relative rounded-lg overflow-hidden shadow-compassion">
              <img
                src={cryptoImage}
                alt="Cryptocurrency donations making a difference"
                className="w-full h-64 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="text-xl font-bold text-foreground mb-2">
                  Your Crypto = Direct Relief
                </h3>
                <p className="text-muted-foreground text-sm">
                  Every donation is immediately converted and sent to families in need
                </p>
              </div>
            </div>

            {/* Impact Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="tilt-3d text-center p-4">
                <div className="text-2xl font-bold text-primary mb-1">$2.4M</div>
                <div className="text-sm text-muted-foreground">Total Raised</div>
              </Card>
              <Card className="tilt-3d text-center p-4">
                <div className="text-2xl font-bold text-accent mb-1">15,432</div>
                <div className="text-sm text-muted-foreground">Families Helped</div>
              </Card>
              <Card className="tilt-3d text-center p-4">
                <div className="text-2xl font-bold text-secondary mb-1">24h</div>
                <div className="text-sm text-muted-foreground">Avg. Delivery Time</div>
              </Card>
              <Card className="tilt-3d text-center p-4">
                <div className="text-2xl font-bold text-primary-glow mb-1">100%</div>
                <div className="text-sm text-muted-foreground">Transparency</div>
              </Card>
            </div>

            {/* Features */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Zap className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Instant Processing</p>
                  <p className="text-sm text-muted-foreground">Donations processed within minutes</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Shield className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Blockchain Verified</p>
                  <p className="text-sm text-muted-foreground">Every transaction is publicly auditable</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Bitcoin className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Multi-Currency Support</p>
                  <p className="text-sm text-muted-foreground">BTC, ETH, USDT, USDC and more</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CryptoDonationSection;
