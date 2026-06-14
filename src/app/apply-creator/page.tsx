import { ArrowRight, DollarSign, Users, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CreatorApplicationForm } from "./CreatorApplicationForm";

const BENEFITS = [
  {
    icon: DollarSign,
    title: "Earn from your expertise",
    description:
      "Price your guides at $9–$29. You keep 70% of every sale, paid monthly.",
  },
  {
    icon: Users,
    title: "Buyers verify your routes",
    description:
      "Real travelers upload trip logs after following your guide, adding social proof automatically.",
  },
  {
    icon: Clock,
    title: "Set it up once, earn ongoing",
    description:
      "Build your itinerary once. It stays live and keeps selling while you create new content.",
  },
  {
    icon: ArrowRight,
    title: "Use what you already have",
    description:
      "Your social content is your proof. We review your content, not a portfolio or CV.",
  },
];

export default function ApplyCreatorPage() {
  return (
    <div className="container mx-auto max-w-6xl px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        {/* Left — Info */}
        <div>
          <Badge className="mb-4 bg-emerald-100 text-emerald-700 border-emerald-200">
            Creator Program
          </Badge>

          <h1 className="text-4xl font-bold leading-tight mb-4">
            Turn your travel content into paid mobile guides.
          </h1>

          <p className="text-muted-foreground text-lg leading-relaxed mb-8">
            Let your buyers verify and improve your routes with real trip data.
            Your audience already trusts you — TripLoop gives you a way to
            monetize that trust with a product that gets better over time.
          </p>

          <div className="space-y-6 mb-10">
            {BENEFITS.map((b) => (
              <div key={b.title} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <b.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold mb-0.5">{b.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {b.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Social proof quote */}
          <div className="bg-muted/40 border border-border/60 rounded-xl p-5">
            <p className="text-sm italic text-muted-foreground leading-relaxed mb-3">
              &ldquo;I had 48K followers but zero way to monetize my Tokyo
              guides. TripLoop let me publish my first route in one afternoon.
              143 buyers in 3 months.&rdquo;
            </p>
            <p className="text-sm font-semibold">
              Tomoko H.{" "}
              <span className="font-normal text-muted-foreground">
                — Tokyo creator
              </span>
            </p>
          </div>
        </div>

        {/* Right — Form */}
        <div className="bg-card border border-border/60 rounded-2xl p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-1">Apply as a Creator</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Takes about 3 minutes. We respond within 3–5 business days.
          </p>
          <CreatorApplicationForm />
        </div>
      </div>
    </div>
  );
}
