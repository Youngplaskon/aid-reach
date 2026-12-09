import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ExternalLink, TrendingUp, DollarSign, Users, Eye, Shield } from "lucide-react";

const TransparencySection = () => {
  const blockchainData = [
    {
      transaction: "0x742d35...0b8d4",
      amount: "$2,450 USDT",
      recipient: "Gaza Emergency Fund",
      status: "Delivered",
      date: "2 hours ago",
      families: 12
    },
    {
      transaction: "0x89fb21...5c3a2",
      amount: "0.05 BTC",
      recipient: "Ukraine Medical Aid",
      status: "Converting",
      date: "4 hours ago",
      families: 8
    },
    {
      transaction: "0x1a2b3c...7d8e9",
      amount: "$1,200 USDC",
      recipient: "Sudan Food Relief",
      status: "Delivered",
      date: "6 hours ago",
      families: 15
    }
  ];

  const fundAllocation = [
    { area: "Gaza Emergency Relief", percentage: 45, amount: "$1.08M", color: "bg-destructive" },
    { area: "Ukraine Humanitarian Aid", percentage: 30, amount: "$720K", color: "bg-primary" },
    { area: "Sudan Crisis Response", percentage: 15, amount: "$360K", color: "bg-accent" },
    { area: "Administrative Costs", percentage: 10, amount: "$240K", color: "bg-muted-foreground" }
  ];

  return (
    <section id="transparency" className="py-20 bg-muted/20">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge className="mb-4 text-sm px-4 py-2">
            <Eye className="w-4 h-4 mr-2" />
            Full Transparency
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Track Every Dollar
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Complete transparency through blockchain technology. See exactly where your donations go 
            and track their impact in real-time.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Real-time Transactions */}
          <div className="space-y-6">
            <Card className="tilt-3d shadow-compassion border-2 border-primary/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <TrendingUp className="w-6 h-6 text-primary" />
                  Live Blockchain Transactions
                </CardTitle>
                <CardDescription>
                  Real-time donations being processed and delivered to crisis areas
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {blockchainData.map((tx, index) => (
                  <div key={index} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                            {tx.transaction}
                          </code>
                          <Button variant="ghost" size="icon" className="h-6 w-6">
                            <ExternalLink className="w-3 h-3" />
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">{tx.date}</p>
                      </div>
                      <Badge 
                        variant={tx.status === "Delivered" ? "default" : "secondary"}
                        className="ml-2"
                      >
                        {tx.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Amount</p>
                        <p className="font-semibold text-primary">{tx.amount}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Families Helped</p>
                        <p className="font-semibold">{tx.families}</p>
                      </div>
                    </div>
                    
                    <div className="mt-2">
                      <p className="text-muted-foreground text-sm">Recipient</p>
                      <p className="font-medium">{tx.recipient}</p>
                    </div>
                  </div>
                ))}
                
                <Button variant="outline" className="w-full">
                  <Eye className="w-4 h-4 mr-2" />
                  View All Transactions
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Fund Allocation */}
          <div className="space-y-6">
            <Card className="tilt-3d shadow-hope border-2 border-primary/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <DollarSign className="w-6 h-6 text-primary" />
                  Fund Allocation
                </CardTitle>
                <CardDescription>
                  How your donations are distributed across crisis areas
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center p-6 bg-gradient-to-r from-primary/5 to-primary-glow/5 rounded-lg">
                  <div className="text-3xl font-bold text-primary mb-2">$2.4M</div>
                  <div className="text-muted-foreground">Total Funds Raised</div>
                </div>

                <div className="space-y-4">
                  {fundAllocation.map((fund, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{fund.area}</span>
                        <div className="text-right">
                          <div className="text-sm font-semibold">{fund.amount}</div>
                          <div className="text-xs text-muted-foreground">{fund.percentage}%</div>
                        </div>
                      </div>
                      <Progress value={fund.percentage} className="h-2" />
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">Transparency Guarantee</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    90% of all donations go directly to families in need. Administrative costs 
                    are kept minimal and fully transparent.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Impact Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="tilt-3d text-center p-6">
                <Users className="w-8 h-8 text-primary mx-auto mb-3" />
                <div className="text-2xl font-bold text-foreground">15,432</div>
                <div className="text-sm text-muted-foreground">Families Helped</div>
              </Card>
              <Card className="tilt-3d text-center p-6">
                <TrendingUp className="w-8 h-8 text-accent mx-auto mb-3" />
                <div className="text-2xl font-bold text-foreground">4,821</div>
                <div className="text-sm text-muted-foreground">Donations Made</div>
              </Card>
            </div>
          </div>
        </div>

        {/* Verification Links */}
        <div className="mt-16 text-center">
          <h3 className="text-xl font-bold text-foreground mb-6">
            Verify Our Impact
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            <Button variant="outline">
              <ExternalLink className="w-4 h-4 mr-2" />
              Blockchain Explorer
            </Button>
            <Button variant="outline">
              <ExternalLink className="w-4 h-4 mr-2" />
              Audit Reports
            </Button>
            <Button variant="outline">
              <ExternalLink className="w-4 h-4 mr-2" />
              Impact Reports
            </Button>
            <Button variant="outline">
              <ExternalLink className="w-4 h-4 mr-2" />
              Partner Organizations
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TransparencySection;