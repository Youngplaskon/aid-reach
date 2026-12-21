import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Eye, FileText, Wallet, MapPinned, ShieldCheck } from "lucide-react";

const commitments = [
  {
    icon: Wallet,
    title: "Donation records",
    description: "Publish donation totals and transaction references when they are available and can be independently checked.",
  },
  {
    icon: MapPinned,
    title: "Relief activity",
    description: "Explain which communities and priority needs a fundraising appeal is intended to support.",
  },
  {
    icon: FileText,
    title: "Use-of-funds updates",
    description: "Share dated summaries and supporting documentation as funds are received, allocated, and disbursed.",
  },
];

const TransparencySection = () => (
  <section id="transparency" className="py-20 bg-muted/20">
    <div className="container mx-auto px-4">
      <div className="text-center mb-14">
        <Badge className="mb-4 text-sm px-4 py-2">
          <Eye className="w-4 h-4 mr-2" />
          Accountability matters
        </Badge>
        <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
          Trust is built through clear reporting
        </h2>
        <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          People who give deserve to understand what a campaign supports. Aid Reach is committed
          to making donation information, relief priorities, and available updates easier to find.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {commitments.map(({ icon: Icon, title, description }) => (
          <Card key={title} className="h-full border-border/70 shadow-sm">
            <CardHeader>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-2">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-xl">{title}</CardTitle>
              <CardDescription className="text-sm leading-relaxed">{description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="max-w-4xl mx-auto mt-10 rounded-2xl border border-primary/15 bg-card p-6 md:p-8 flex flex-col sm:flex-row gap-4 items-start">
        <ShieldCheck className="w-7 h-7 text-primary shrink-0" />
        <div>
          <h3 className="font-semibold text-foreground mb-2">No invented impact figures</h3>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
            We will only present totals, delivery claims, partner names, and audit documents when
            they are supported by records that can be reviewed. If a report is not yet available,
            it should be identified as pending rather than presented as completed.
          </p>
        </div>
      </div>
    </div>
  </section>
);

export default TransparencySection;
