import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Star,
  Upload,
  Coins,
  Map,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TripCard } from "@/components/trips/TripCard";
import { MOCK_TRIPS, MOCK_CREATORS } from "@/lib/mock-data";

const HOW_IT_WORKS = [
  {
    icon: Map,
    title: "Browse creator itineraries",
    description:
      "Explore mobile-first travel guides made by creators who actually lived in these cities.",
  },
  {
    icon: CheckCircle2,
    title: "Purchase & follow the route",
    description:
      "Get a full day-by-day guide with exact places, times, and insider tips on your phone.",
  },
  {
    icon: Upload,
    title: "Upload your real trip log",
    description:
      "After your trip, share photos, actual costs, and tips to verify the route.",
  },
  {
    icon: Coins,
    title: "Earn credits for your next guide",
    description:
      "Verified trip logs earn you credits — use them toward your next itinerary purchase.",
  },
];

export default function HomePage() {
  const featuredTrips = MOCK_TRIPS.slice(0, 3);

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-emerald-950 text-white">
        <div className="absolute inset-0 opacity-20">
          <Image
            src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1400&q=80"
            alt="Travel background"
            fill
            className="object-cover"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-gray-950/60 via-gray-900/70 to-gray-950" />

        <div className="relative container mx-auto max-w-6xl px-4 py-28 md:py-40">
          <div className="max-w-3xl">
            <Badge
              variant="secondary"
              className="mb-6 bg-emerald-500/20 text-emerald-300 border-emerald-500/30 font-medium"
            >
              Global Validation Beta
            </Badge>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6 tracking-tight">
              Creator-made travel routes,{" "}
              <span className="text-emerald-400">verified by real travelers.</span>
            </h1>

            <p className="text-lg md:text-xl text-gray-300 mb-10 leading-relaxed max-w-2xl">
              Buy mobile-first itineraries from travel creators who know the city.
              Follow the route, share real photos and costs after your trip, and
              earn credits for your next guide.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/explore">
                <Button
                  size="lg"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-8 gap-2 w-full sm:w-auto"
                >
                  Explore Trips
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/apply-creator">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10 font-semibold px-8 w-full sm:w-auto"
                >
                  Apply as Creator
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 mt-10 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {MOCK_CREATORS.map((c) => (
                    <Image
                      key={c.id}
                      src={c.avatarUrl}
                      alt={c.name}
                      width={28}
                      height={28}
                      className="rounded-full border-2 border-gray-900"
                    />
                  ))}
                </div>
                <span>{MOCK_CREATORS.length} creators live</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>4.8 avg rating across all trips</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Trips */}
      <section className="py-20 bg-background">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-2">Featured Routes</h2>
              <p className="text-muted-foreground">
                Verified by real travelers. Tokyo, Seoul, Bangkok.
              </p>
            </div>
            <Link href="/explore">
              <Button variant="outline" size="sm" className="gap-1.5">
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredTrips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold mb-3">How TripLoop works</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Buy a route, follow it, verify it, earn credits. A loop that makes
              every guide better for the next traveler.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center">
                <div className="relative mb-5">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <step.icon className="h-6 w-6" />
                  </div>
                  <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-bold">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Creator CTA */}
      <section className="py-20 bg-gradient-to-r from-emerald-700 to-emerald-600 text-white">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4 bg-white/20 text-white border-white/30 font-medium">
                For Creators
              </Badge>
              <h2 className="text-3xl font-bold mb-4 leading-tight">
                Turn your travel content into paid mobile guides.
              </h2>
              <p className="text-emerald-100 mb-8 leading-relaxed">
                Let your buyers verify and improve your routes with real trip data.
                Your audience already trusts your recommendations — TripLoop makes
                it easy to monetize that trust.
              </p>
              <Link href="/apply-creator">
                <Button
                  size="lg"
                  className="bg-white text-emerald-700 hover:bg-emerald-50 font-semibold gap-2"
                >
                  Apply as Creator
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Guide price range", value: "$9–$29" },
                { label: "Buyers per route", value: "50–200" },
                { label: "Setup time", value: "< 2 hours" },
                { label: "Creator revenue share", value: "70%" },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="bg-white/10 border border-white/20 rounded-xl p-5 text-center"
                >
                  <div className="text-2xl font-bold mb-1">{value}</div>
                  <div className="text-sm text-emerald-200">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Buyer Waitlist CTA */}
      <section className="py-20 bg-background">
        <div className="container mx-auto max-w-6xl px-4 text-center">
          <div className="max-w-xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">
              Ready to follow a creator-made route?
            </h2>
            <p className="text-muted-foreground mb-8">
              Join the waitlist and be the first to access guides for Tokyo, Seoul,
              and Bangkok.
            </p>
            <Link href="/waitlist">
              <Button
                size="lg"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-10 gap-2"
              >
                Join the Buyer Waitlist
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <p className="text-xs text-muted-foreground mt-4">
              Free to join · No credit card required
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
