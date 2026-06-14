import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ExternalLink,
  MapPin,
  BookOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { TripCard } from "@/components/trips/TripCard";
import { fetchCreatorProfile } from "@/lib/creators";

interface PageProps {
  params: Promise<{ username: string }>;
}

function formatFollowers(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
  return String(count);
}

export default async function CreatorProfilePage({ params }: PageProps) {
  const { username } = await params;
  const data = await fetchCreatorProfile(username);

  if (!data) notFound();

  const { creator, trips: creatorTrips, totalLogs, totalBuyers } = data;

  return (
    <div>
      {/* Header Banner */}
      <div className="h-40 bg-gradient-to-r from-emerald-800 to-emerald-600" />

      <div className="container mx-auto max-w-6xl px-4">
        {/* Profile Section */}
        <div className="relative -mt-16 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
            <div className="relative h-28 w-28 rounded-2xl border-4 border-background overflow-hidden shadow-lg shrink-0">
              <Image
                src={creator.avatarUrl}
                alt={creator.name}
                fill
                className="object-cover"
              />
            </div>

            <div className="flex-1 min-w-0 pb-2">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold">{creator.name}</h1>
                <Badge
                  variant="secondary"
                  className="bg-emerald-100 text-emerald-700"
                >
                  Verified Creator
                </Badge>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                {creator.country}
              </div>
            </div>

            <div className="pb-2">
              <Link href="/waitlist">
                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  Join Waitlist
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  value: formatFollowers(creator.followerCount),
                  label: "Followers",
                },
                {
                  value: creator.tripsPublished,
                  label: "Routes",
                },
                {
                  value: totalLogs,
                  label: "Trip logs",
                },
              ].map(({ value, label }) => (
                <div
                  key={label}
                  className="text-center p-3 rounded-xl bg-muted/40 border border-border/60"
                >
                  <div className="text-lg font-bold">{value}</div>
                  <div className="text-xs text-muted-foreground">{label}</div>
                </div>
              ))}
            </div>

            {/* Bio */}
            <div>
              <h2 className="font-semibold mb-2">About</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {creator.bio}
              </p>
            </div>

            <Separator />

            {/* Social Links */}
            {Object.keys(creator.socialLinks).length > 0 && (
              <div>
                <h2 className="font-semibold mb-3">Find me on</h2>
                <div className="space-y-2">
                  {creator.socialLinks.instagram && (
                    <a
                      href={creator.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors group"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 to-orange-400 text-white shrink-0 text-xs font-bold">
                        IG
                      </div>
                      <span>Instagram</span>
                      <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
                    </a>
                  )}
                  {creator.socialLinks.tiktok && (
                    <a
                      href={creator.socialLinks.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors group"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white shrink-0 text-xs font-bold">
                        TK
                      </div>
                      <span>TikTok</span>
                      <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
                    </a>
                  )}
                  {creator.socialLinks.youtube && (
                    <a
                      href={creator.socialLinks.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors group"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white shrink-0 text-xs font-bold">
                        YT
                      </div>
                      <span>YouTube</span>
                      <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
                    </a>
                  )}
                </div>
              </div>
            )}

            <Separator />

            {/* Total Impact */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <p className="text-sm font-semibold text-emerald-800 mb-1">
                Total buyer impact
              </p>
              <p className="text-2xl font-bold text-emerald-700">{totalBuyers}</p>
              <p className="text-xs text-emerald-600">travelers followed these routes</p>
            </div>
          </div>

          {/* Main Content — Published Trips */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Published Routes</h2>
              <Badge variant="secondary">{creatorTrips.length} routes</Badge>
            </div>

            {creatorTrips.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {creatorTrips.map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p>No routes published yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
