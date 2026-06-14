import { TripCard } from "@/components/trips/TripCard";
import { fetchPublishedTrips } from "@/lib/trips";
import { Badge } from "@/components/ui/badge";
import { Filter } from "lucide-react";

const STYLE_FILTERS = ["All", "Food", "Culture", "Nightlife", "Budget"];

export default async function ExplorePage() {
  const trips = await fetchPublishedTrips();

  const destinations = ["All", ...Array.from(new Set(trips.map((t) => t.destination))).sort()];

  return (
    <div className="container mx-auto max-w-6xl px-4 py-12">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-3">Explore Trips</h1>
        <p className="text-muted-foreground text-lg">
          {trips.length} creator-made routes · Verified by real travelers
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-6 mb-10 pb-8 border-b">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
            <Filter className="h-3.5 w-3.5" />
            Destination
          </div>
          <div className="flex flex-wrap gap-2">
            {destinations.map((d) => (
              <Badge
                key={d}
                variant={d === "All" ? "default" : "secondary"}
                className={
                  d === "All"
                    ? "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                    : "cursor-pointer hover:bg-muted-foreground/20"
                }
              >
                {d}
              </Badge>
            ))}
          </div>
        </div>

        <div className="sm:border-l sm:pl-6">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
            Travel Style
          </div>
          <div className="flex flex-wrap gap-2">
            {STYLE_FILTERS.map((s) => (
              <Badge
                key={s}
                variant="secondary"
                className="cursor-pointer hover:bg-muted-foreground/20"
              >
                {s}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Trip Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trips.map((trip) => (
          <TripCard key={trip.id} trip={trip} />
        ))}
      </div>

      {trips.length === 0 && (
        <div className="text-center py-20 text-muted-foreground">
          No trips available yet. Check back soon.
        </div>
      )}
    </div>
  );
}
