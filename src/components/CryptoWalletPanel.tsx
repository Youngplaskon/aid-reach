import { useState } from "react";
import { Copy, Eye, EyeOff, QrCode, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export const walletAddresses = {
  bitcoin: { name: "Bitcoin (BTC)", network: "Bitcoin Network", address: "bc1qgwcsk7ejyq3u5747xa9r49lyn3a3dpk7e2xx26" },
  ethereum: { name: "Ethereum (ETH)", network: "Ethereum Mainnet", address: "0x88fd1a2E86C723f522d2e47BB725b4633A12cf20" },
  usdt: { name: "USDT Tether", network: "TRC20", address: "TSThbFbqfViVxNSg9cnQ6taqSghH8p6kyc" },
  xrp: { name: "XRP", network: "XRP Ledger", address: "rE5apkmMAn1WC5UEoVScT6kATnocbSqEzu" },
  bnb: { name: "BNB", network: "BNB Smart Chain (BEP20)", address: "0x88fd1a2E86C723f522d2e47BB725b4633A12cf20" },
} as const;

const CryptoWalletPanel = () => {
  const { toast } = useToast();
  const [selected, setSelected] = useState<keyof typeof walletAddresses>("bitcoin");
  const [revealed, setRevealed] = useState(false);
  const wallet = walletAddresses[selected];
  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(wallet.address);
      toast({ title: "Wallet address copied", description: wallet.name });
    } catch {
      toast({ title: "Copy unavailable", description: "Please select and copy the address manually.", variant: "destructive" });
    }
  };

  return (
    <Card className="border-2 border-primary/20 shadow-depth overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
        <CardTitle className="flex items-center gap-2 text-xl"><Wallet className="w-5 h-5 text-primary" /> Official donation wallets</CardTitle>
        <CardDescription>Choose a cryptocurrency to view the same receiving address displayed on our homepage. Confirm the network before sending.</CardDescription>
      </CardHeader>
      <CardContent className="p-5 space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Cryptocurrency</label>
          <Select value={selected} onValueChange={(value) => { setSelected(value as keyof typeof walletAddresses); setRevealed(false); }}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(walletAddresses).map(([key, item]) => <SelectItem key={key} value={key}>{item.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">{wallet.name}</span>
            <span className="text-xs rounded-full bg-primary/10 text-primary px-2 py-1">{wallet.network}</span>
          </div>
          {revealed ? (
            <>
              <p className="font-mono text-sm break-all select-all">{wallet.address}</p>
              <Button type="button" className="w-full" onClick={copyAddress}><Copy className="w-4 h-4 mr-2" />Copy wallet address</Button>
            </>
          ) : (
            <Button type="button" variant="outline" className="w-full" onClick={() => setRevealed(true)}><Eye className="w-4 h-4 mr-2" />View wallet address</Button>
          )}
        </div>
        {revealed && <div className="flex flex-col items-center gap-2 rounded-xl border border-border p-4">
          <img src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(wallet.address)}`} alt={`${wallet.name} donation QR code`} className="w-44 h-44 rounded-md bg-white p-2" />
          <p className="text-xs text-muted-foreground flex items-center gap-1"><QrCode className="w-3 h-3" />Scan to copy the receiving address</p>
        </div>}
        <p className="text-xs text-muted-foreground">Send only {wallet.name} using the {wallet.network} network. Sending through a different network may result in permanent loss. Always verify the address before confirming your transfer.</p>
      </CardContent>
    </Card>
  );
};

export default CryptoWalletPanel;
