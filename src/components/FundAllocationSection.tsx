import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from "recharts";
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Package, 
  Heart,
  Eye,
  RefreshCw,
  Download 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const FundAllocationSection = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showDetailed, setShowDetailed] = useState(false);

  const allocationData = [
    { name: "Emergency Aid", value: 45, amount: "$2,250,000", color: "hsl(var(--destructive))" },
    { name: "Medical Supplies", value: 25, amount: "$1,250,000", color: "hsl(var(--primary))" },
    { name: "Food & Water", value: 20, amount: "$1,000,000", color: "hsl(var(--secondary))" },
    { name: "Operations", value: 10, amount: "$500,000", color: "hsl(var(--accent))" }
  ];

  const monthlyTrends = [
    { month: "Jan", amount: 150000 },
    { month: "Feb", amount: 230000 },
    { month: "Mar", amount: 180000 },
    { month: "Apr", amount: 290000 },
    { month: "May", amount: 350000 },
    { month: "Jun", amount: 420000 }
  ];

  const handleRefreshData = async () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Data Refreshed",
        description: "Fund allocation data has been updated with the latest information.",
      });
    }, 2000);
  };

  const handleDownloadReport = () => {
    toast({
      title: "Report Generated",
      description: "Transparency report has been downloaded successfully.",
    });
  };

  const handleViewDetails = () => {
    setShowDetailed(!showDetailed);
    toast({
      title: showDetailed ? "Hiding Details" : "Showing Details",
      description: showDetailed ? "Compact view enabled" : "Detailed allocation breakdown displayed",
    });
  };

  return (
    <section id="allocation" className="py-20 bg-gradient-to-br from-background via-muted/20 to-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge className="mb-4 text-sm px-4 py-2 bg-primary/10 text-primary border-primary/20">
            Financial Transparency
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Fund Allocation Dashboard
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            See exactly how every dollar is allocated across our humanitarian programs.
            Complete transparency through blockchain technology.
          </p>
          
          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button 
              variant="hero" 
              onClick={handleRefreshData}
              loading={isLoading}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Data
            </Button>
            <Button variant="outline" onClick={handleViewDetails}>
              <Eye className="w-4 h-4 mr-2" />
              {showDetailed ? "Simple View" : "Detailed View"}
            </Button>
            <Button variant="secondary" onClick={handleDownloadReport}>
              <Download className="w-4 h-4 mr-2" />
              Download Report
            </Button>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12 animate-slide-up">
          <Card className="tilt-3d hover:shadow-hope transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <DollarSign className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Raised</p>
                  <p className="text-2xl font-bold text-foreground">$5.2M</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="tilt-3d hover:shadow-hope transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                 <div className="p-3 bg-primary/10 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">This Month</p>
                  <p className="text-2xl font-bold text-foreground">$420K</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="tilt-3d hover:shadow-hope transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                 <div className="p-3 bg-secondary/10 rounded-lg">
                  <Users className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Families Helped</p>
                  <p className="text-2xl font-bold text-foreground">12,450</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="tilt-3d hover:shadow-hope transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                 <div className="p-3 bg-accent/10 rounded-lg">
                  <Package className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Aid Packages</p>
                  <p className="text-2xl font-bold text-foreground">28,900</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12 animate-fade-in">
          {/* Pie Chart - Fund Allocation */}
          <Card className="tilt-3d hover:shadow-compassion transition-all duration-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary" />
                Current Fund Allocation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={allocationData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {allocationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Bar Chart - Monthly Trends */}
          <Card className="tilt-3d hover:shadow-compassion transition-all duration-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Monthly Donation Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, "Donations"]} />
                    <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Breakdown */}
        {showDetailed && (
          <div className="animate-fade-in">
            <Card className="tilt-3d mb-8">
              <CardHeader>
                <CardTitle>Detailed Fund Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {allocationData.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: item.color }}
                        />
                        <h4 className="font-medium text-foreground">{item.name}</h4>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-foreground">{item.amount}</p>
                        <p className="text-sm text-muted-foreground">{item.value}% of total</p>
                      </div>
                    </div>
                    <Progress value={item.value} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Call to Action */}
        <div className="text-center">
          <Card className="tilt-3d max-w-2xl mx-auto bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-foreground mb-4">
                Join Our Transparent Mission
              </h3>
              <p className="text-muted-foreground mb-6">
                Every donation is tracked on the blockchain. See the real-time impact of your contribution.
              </p>
              <Button variant="donate" size="lg" className="shadow-hope hover:shadow-compassion">
                Start Donating Now
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default FundAllocationSection;