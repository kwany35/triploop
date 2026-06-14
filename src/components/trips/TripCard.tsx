import Link from "next/link";
import Image from "next/image";
import { Star, Clock, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Trip } from "@/types";

const STYLE_LABELS: Record<string, string> = {
  food: "Food",
  culture: "Culture",
  nature: "Nature",
  nightlife: "Nightlife",
  budget: "Budget",
  luxury: "Luxury",
  adventure: "Adventure",
  relaxation: "Relaxation",
};

interface TripCardProps {
  trip: Trip;
}

export function TripCard({ trip }: TripCardProps) {
  return (
    <Link href={`/trip/${trip.slug}`}>
      <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 border-border/60 hover:border-emerald-200 cursor-pointer p-0">
        <div className="relative h-48 overflow-hidden">
          <Image
            src={trip.coverImageUrl}
            alt={trip.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <div className="absolute top-3 right-3">
            <span className="bg-white/95 text-gray-900 text-sm font-bold px-2.5 py-1 rounded-md shadow-sm">
              ${trip.price}
            </span>
          </div>
          {trip.isVerified && (
            <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-emerald-600/90 text-white text-xs font-medium px-2 py-1 rounded-full">
              <CheckCircle2 className="h-3 w-3" />
              Verified
            </div>
          )}
        </div>

        <CardContent className="p-4">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
            <span className="font-medium text-foreground">{trip.destination}</span>
            <span>·</span>
            <Clock className="h-3 w-3" />
            <span>{trip.duration} days</span>
          </div>

          <h3 className="font-semibold text-sm leading-snug mb-2 group-hover:text-emerald-700 transition-colors line-clamp-2">
            {trip.title}
          </h3>

          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
            {trip.shortDescription}
          </p>

          <div className="flex flex-wrap gap-1 mb-3">
            {trip.travelStyles.slice(0, 2).map((style) => (
              <Badge key={style} variant="secondary" className="text-xs px-2 py-0">
                {STYLE_LABELS[style] ?? style}
              </Badge>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <span className="font-medium text-foreground">{trip.rating}</span>
              <span>({trip.travelerLogs.length} logs)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Image
                src={trip.creator.avatarUrl}
                alt={trip.creator.name}
                width={20}
                height={20}
                className="rounded-full"
              />
              <span>{trip.creator.name.split(" ")[0]}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
