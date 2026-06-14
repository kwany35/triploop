"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Calendar, ChevronRight, Star, Clock, Upload, Gift } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { UserTrip } from "@/types";

const LS_UUID_KEY = "tl_buyer_uuid";
const LS_EMAIL_KEY = "tl_buyer_email";

const STATUS_CONFIG = {
  purchased: { label: "Ready to Go", color: "bg-blue-100 text-blue-700" },
  in_progress: { label: "In Progress", color: "bg-amber-100 text-amber-700" },
  completed: { label: "Completed", color: "bg-emerald-100 text-emerald-700" },
  log_uploaded: { label: "Log Uploaded", color: "bg-purple-100 text-purple-700" },
} as const;

export default function DashboardPage() {
  const [trips, setTrips] = useState<UserTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  const [uuid, setUuid] = useState<string | null>(null);

  useEffect(() => {
    const storedUuid = localStorage.getItem(LS_UUID_KEY);
    const storedEmail = localStorage.getItem(LS_EMAIL_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUuid(storedUuid);
    setEmail(storedEmail);

    if (!storedUuid) {
      setLoading(false);
      return;
    }

    fetch(`/api/user-trips?uuid=${storedUuid}`)
      .then((r) => r.json())
      .then((json: { trips?: UserTrip[] }) => setTrips(json.trips ?? []))
      .catch(() => setTrips([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-400">Loading your trips...</p>
      </main>
    );
  }

  if (!uuid) {
    return (
      <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 px-4">
        <h1 className="text-2xl font-bold text-gray-900">No trips yet</h1>
        <p className="text-gray-500 text-center">
          Purchase a trip to access your personal dashboard.
        </p>
        <Link href="/explore">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">Browse Trips</Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-3xl mx-auto px-4">
        {/* 헤더 */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Trips</h1>
            {email && <p className="text-sm text-gray-400 mt-0.5">{email}</p>}
          </div>
          <Link href="/dashboard/rewards">
            <Button variant="outline" size="sm">
              <Gift className="w-4 h-4 mr-1.5" />
              Rewards
            </Button>
          </Link>
        </div>

        {trips.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 mb-4">You haven&apos;t purchased any trips yet.</p>
            <Link href="/explore">
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">Browse Trips</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {trips.map((trip) => {
              const statusCfg = STATUS_CONFIG[trip.status] ?? STATUS_CONFIG.purchased;
              return (
                <Link key={trip.id} href={`/dashboard/trip/${trip.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-0">
                      <div className="flex items-stretch">
                        {/* TODO: 출시 후 next/image로 교체 (외부 도메인 설정 + LCP 최적화). MVP에서는 외부 URL을 직접 렌더. */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={trip.coverImageUrl}
                          alt={trip.tripTitle}
                          className="w-28 h-28 object-cover rounded-l-lg flex-shrink-0"
                        />
                        <div className="flex-1 p-4 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h2 className="font-semibold text-gray-900 truncate">
                                {trip.tripTitle}
                              </h2>
                              <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5" />
                                  {trip.tripDestination}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3.5 h-3.5" />
                                  {trip.tripDuration} days
                                </span>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                          </div>

                          <div className="mt-3 flex items-center gap-3">
                            <Badge className={`text-xs px-2 py-0.5 ${statusCfg.color}`}>
                              {statusCfg.label}
                            </Badge>
                            {trip.status === "completed" && (
                              <span className="text-xs text-emerald-600 flex items-center gap-1">
                                <Upload className="w-3 h-3" />
                                Upload your log
                              </span>
                            )}
                          </div>

                          {/* 진행률 바 */}
                          {trip.progressPercent > 0 && (
                            <div className="mt-2">
                              <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  Progress
                                </span>
                                <span>{trip.progressPercent}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-1.5">
                                <div
                                  className="bg-emerald-500 h-1.5 rounded-full transition-all"
                                  style={{ width: `${trip.progressPercent}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}

        <div className="mt-6 text-center">
          <Link href="/explore">
            <Button variant="outline" size="sm">
              <Star className="w-4 h-4 mr-1.5" />
              Explore More Trips
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
