import { Star, CheckCircle2, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { WaitlistForm } from "./WaitlistForm";

const SOCIAL_PROOF = [
  { value: "3", label: "Destinations available" },
  { value: "$9–$29", label: "Guide price range" },
  { value: "449+", label: "Early signups" },
];

export default function WaitlistPage() {
  return (
    <div className="container mx-auto max-w-6xl px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        {/* Left — Info */}
        <div>
          <Badge className="mb-4 bg-emerald-100 text-emerald-700 border-emerald-200">
            Early Access
          </Badge>

          <h1 className="text-4xl font-bold leading-tight mb-4">
            Follow creator-made routes on your phone.
          </h1>

          <p className="text-muted-foreground text-lg leading-relaxed mb-8">
            Share real photos, costs, and tips after your trip to earn credits
            for your next adventure. Join the waitlist to be first in line when
            Tokyo, Seoul, and Bangkok guides go live.
          </p>

          {/* Social proof numbers */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {SOCIAL_PROOF.map(({ value, label }) => (
              <div
                key={label}
                className="bg-muted/40 border border-border/60 rounded-xl p-4 text-center"
              >
                <div className="text-xl font-bold">{value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* What you get */}
          <div className="space-y-4 mb-8">
            <h3 className="font-semibold">What you get as a buyer:</h3>
            {[
              {
                icon: CheckCircle2,
                text: "Mobile-first day-by-day itineraries with exact addresses",
              },
              {
                icon: Star,
                text: "Reviews and verified logs from real travelers who followed the route",
              },
              {
                icon: TrendingUp,
                text: "Credits when you upload your own trip log after following the route",
              },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-start gap-3">
                <Icon className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {text}
                </p>
              </div>
            ))}
          </div>

          {/* Sample trip preview */}
          <div className="bg-muted/30 border border-border/60 rounded-xl p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Example route available now
            </p>
            <p className="font-semibold mb-1">
              Tokyo 3-Day Food &amp; Culture Route
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>4.8 · 143 buyers · $19</span>
            </div>
          </div>
        </div>

        {/* Right — Form */}
        <div className="bg-card border border-border/60 rounded-2xl p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-1">Join the Buyer Waitlist</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Be notified when guides for your destination go live.
          </p>
          <WaitlistForm />
        </div>
      </div>
    </div>
  );
}
