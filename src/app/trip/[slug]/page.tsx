import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Clock,
  MapPin,
  Star,
  CheckCircle2,
  ChevronRight,
  Users,
  DollarSign,
  Camera,
  Lock,
  ArrowRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { fetchTripBySlug } from "@/lib/trips";

const STYLE_LABELS: Record<string, string> = {
  food: "Food & Dining",
  culture: "Culture",
  nature: "Nature",
  nightlife: "Nightlife",
  budget: "Budget",
  luxury: "Luxury",
  adventure: "Adventure",
  relaxation: "Relaxation",
};

const CATEGORY_COLORS: Record<string, string> = {
  food: "bg-orange-100 text-orange-700",
  transport: "bg-blue-100 text-blue-700",
  accommodation: "bg-purple-100 text-purple-700",
  activity: "bg-green-100 text-green-700",
  nightlife: "bg-pink-100 text-pink-700",
  tip: "bg-yellow-100 text-yellow-700",
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function TripDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const trip = await fetchTripBySlug(slug);

  if (!trip) notFound();

  const previewDays = trip.days.slice(0, 1);

  return (
    <div className="min-h-screen">
      {/* Cover Image */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        <Image
          src={trip.coverImageUrl}
          alt={trip.title}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      </div>

      <div className="container mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 -mt-16 relative">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Header */}
            <div className="bg-background rounded-2xl shadow-sm border p-6 mb-6">
              <div className="flex flex-wrap gap-2 mb-3">
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  <span className="font-medium text-foreground">{trip.destination}</span>
                </div>
                <span className="text-muted-foreground">·</span>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {trip.duration} days
                </div>
                {trip.isVerified && (
                  <>
                    <span className="text-muted-foreground">·</span>
                    <div className="flex items-center gap-1 text-sm text-emerald-600 font-medium">
                      <CheckCircle2 className="h-4 w-4" />
                      Verified Route
                    </div>
                  </>
                )}
              </div>

              <h1 className="text-2xl md:text-3xl font-bold mb-4">{trip.title}</h1>

              <p className="text-muted-foreground leading-relaxed mb-4">
                {trip.fullDescription}
              </p>

              <div className="flex flex-wrap gap-2">
                {trip.travelStyles.map((style) => (
                  <Badge key={style} variant="secondary">
                    {STYLE_LABELS[style] ?? style}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                {
                  icon: Star,
                  value: trip.rating,
                  label: "Rating",
                  color: "text-amber-500",
                },
                {
                  icon: Users,
                  value: trip.totalBuyers,
                  label: "Buyers",
                  color: "text-emerald-600",
                },
                {
                  icon: Camera,
                  value: trip.travelerLogs.length,
                  label: "Trip logs",
                  color: "text-blue-600",
                },
              ].map(({ icon: Icon, value, label, color }) => (
                <Card key={label} className="text-center p-4 border-border/60">
                  <CardContent className="p-0">
                    <Icon className={`h-5 w-5 mx-auto mb-1 ${color}`} />
                    <div className="text-xl font-bold">{value}</div>
                    <div className="text-xs text-muted-foreground">{label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Day-by-day preview (Day 1 only) */}
            <div className="mb-6">
              <h2 className="text-xl font-bold mb-4">Route Preview</h2>

              {previewDays.map((day) => (
                <Card key={day.dayNumber} className="mb-4 border-border/60">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white text-sm font-bold shrink-0">
                        {day.dayNumber}
                      </div>
                      <h3 className="font-semibold">{day.title}</h3>
                    </div>

                    <div className="space-y-3">
                      {day.items.map((item) => (
                        <div key={item.id} className="flex gap-3">
                          <div className="flex flex-col items-center gap-1 shrink-0 w-14">
                            {item.time && (
                              <span className="text-xs text-muted-foreground font-mono">
                                {item.time}
                              </span>
                            )}
                            <div
                              className={`text-xs font-medium px-1.5 py-0.5 rounded ${CATEGORY_COLORS[item.category] ?? "bg-gray-100 text-gray-700"}`}
                            >
                              {item.category}
                            </div>
                          </div>
                          <div className="flex-1 border-l pl-3">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-medium text-sm">{item.title}</p>
                              {item.estimatedCost !== undefined && (
                                <span className="text-xs text-muted-foreground shrink-0">
                                  ~${item.estimatedCost}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Locked days */}
              {trip.days.slice(1).map((day) => (
                <Card
                  key={day.dayNumber}
                  className="mb-4 border-border/60 bg-muted/30"
                >
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground text-sm font-bold shrink-0">
                        {day.dayNumber}
                      </div>
                      <h3 className="font-medium text-muted-foreground flex-1">
                        {day.title}
                      </h3>
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 ml-11">
                      {day.items.length} stops · Purchase to unlock
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Verified Traveler Logs */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <h2 className="text-xl font-bold">Verified Traveler Logs</h2>
                <Badge className="bg-emerald-100 text-emerald-700 border-0">
                  {trip.travelerLogs.length} verified
                </Badge>
              </div>

              <div className="space-y-4">
                {trip.travelerLogs.map((log) => (
                  <Card key={log.id} className="border-border/60">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-3 mb-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={log.avatarUrl} alt={log.buyerName} />
                          <AvatarFallback>{log.buyerName[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-semibold text-sm">{log.buyerName}</p>
                            <div className="flex items-center gap-1">
                              {Array.from({ length: log.rating }).map((_, i) => (
                                <Star
                                  key={i}
                                  className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                                />
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{log.tripDate}</span>
                            <span>·</span>
                            <DollarSign className="h-3 w-3" />
                            <span>Actual spend: ${log.actualCost}</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                        {log.comment}
                      </p>

                      {log.photos.length > 0 && (
                        <div className="flex gap-2 overflow-x-auto pb-1">
                          {log.photos.map((photo, i) => (
                            <div
                              key={i}
                              className="relative h-20 w-28 shrink-0 rounded-lg overflow-hidden"
                            >
                              <Image
                                src={photo}
                                alt={`Trip photo ${i + 1}`}
                                fill
                                className="object-cover"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Purchase Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card className="border-border shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-3xl font-bold">${trip.price}</span>
                    <span className="text-sm text-muted-foreground">one-time</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Lifetime access · No subscription</span>
                  </div>

                  <Link href={`/checkout/${trip.slug}`}>
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold mb-3 gap-2">
                      Buy This Route
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>

                  <Link href="/waitlist">
                    <Button variant="outline" className="w-full mb-4">
                      Join Waitlist Instead
                    </Button>
                  </Link>

                  <Separator className="mb-4" />

                  <ul className="space-y-2.5 text-sm text-muted-foreground">
                    {[
                      `${trip.duration}-day full itinerary`,
                      "Exact addresses & opening hours",
                      "Insider tips from local creator",
                      "Mobile-optimized format",
                      "Verified by real buyers",
                    ].map((feature) => (
                      <li key={feature} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Creator mini card */}
              <Card className="mt-4 border-border/60">
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground mb-3 font-medium uppercase tracking-wide">
                    Created by
                  </p>
                  <Link
                    href={`/creator/${trip.creator.username}`}
                    className="flex items-center gap-3 group"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={trip.creator.avatarUrl}
                        alt={trip.creator.name}
                      />
                      <AvatarFallback>{trip.creator.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm group-hover:text-emerald-600 transition-colors">
                        {trip.creator.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {trip.creator.country} ·{" "}
                        {trip.creator.tripsPublished} routes published
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-emerald-600 transition-colors" />
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
