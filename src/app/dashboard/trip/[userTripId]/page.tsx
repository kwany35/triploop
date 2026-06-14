"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Upload,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { UserTrip, UserTripItem } from "@/types";

const LS_UUID_KEY = "tl_buyer_uuid";

const CATEGORY_COLORS: Record<string, string> = {
  food: "bg-orange-100 text-orange-700",
  transport: "bg-blue-100 text-blue-700",
  accommodation: "bg-purple-100 text-purple-700",
  activity: "bg-green-100 text-green-700",
  nightlife: "bg-pink-100 text-pink-700",
  tip: "bg-gray-100 text-gray-600",
};

interface TripDetailResponse {
  trip?: UserTrip;
  items?: UserTripItem[];
}

interface PatchResponse {
  success?: boolean;
  progressPercent?: number;
  status?: string;
}

export default function TripTrackingPage() {
  const params = useParams();
  const userTripId = params.userTripId as string;

  const [trip, setTrip] = useState<UserTrip | null>(null);
  const [items, setItems] = useState<UserTripItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uuid, setUuid] = useState<string | null>(null);
  const [savingItemId, setSavingItemId] = useState<string | null>(null);

  useEffect(() => {
    const storedUuid = localStorage.getItem(LS_UUID_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUuid(storedUuid);
    if (!storedUuid) {
      setLoading(false);
      return;
    }

    fetch(`/api/user-trips/${userTripId}?uuid=${storedUuid}`)
      .then((r) => r.json())
      .then((json: TripDetailResponse) => {
        if (json.trip) setTrip(json.trip);
        if (json.items) setItems(json.items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userTripId]);

  const handleToggleItem = useCallback(
    async (item: UserTripItem) => {
      if (!uuid) return;
      setSavingItemId(item.id);

      // 낙관적 UI 업데이트
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isCompleted: !i.isCompleted } : i))
      );

      try {
        const res = await fetch(`/api/user-trips/${userTripId}/items`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            itemId: item.id,
            isCompleted: !item.isCompleted,
            buyerUuid: uuid,
          }),
        });

        if (res.ok) {
          const json = await res.json() as PatchResponse;
          setTrip((prev) =>
            prev
              ? {
                  ...prev,
                  progressPercent: json.progressPercent ?? prev.progressPercent,
                  status: (json.status as UserTrip["status"]) ?? prev.status,
                }
              : prev
          );
        } else {
          // 실패 시 롤백
          setItems((prev) =>
            prev.map((i) => (i.id === item.id ? { ...i, isCompleted: item.isCompleted } : i))
          );
        }
      } catch {
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, isCompleted: item.isCompleted } : i))
        );
      } finally {
        setSavingItemId(null);
      }
    },
    [uuid, userTripId]
  );

  const handleActualCostBlur = useCallback(
    async (item: UserTripItem, value: string) => {
      if (!uuid) return;
      const cost = parseFloat(value);
      if (isNaN(cost) || cost < 0) return;

      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, actualCost: cost } : i))
      );

      await fetch(`/api/user-trips/${userTripId}/items`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: item.id,
          isCompleted: item.isCompleted,
          actualCost: cost,
          buyerUuid: uuid,
        }),
      });
    },
    [uuid, userTripId]
  );

  // 날짜별 그룹핑
  const dayGroups = items.reduce<Record<number, UserTripItem[]>>((acc, item) => {
    if (!acc[item.dayNumber]) acc[item.dayNumber] = [];
    acc[item.dayNumber].push(item);
    return acc;
  }, {});

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-400">Loading your trip...</p>
      </main>
    );
  }

  if (!trip) {
    return (
      <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <p className="text-gray-500">Trip not found or access denied.</p>
        <Link href="/dashboard">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
      </main>
    );
  }

  const canUploadLog = trip.status === "completed" || trip.status === "in_progress";
  const logUploaded = trip.status === "log_uploaded";

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* 헤더 */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="text-gray-500">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Dashboard
            </Button>
          </Link>
        </div>

        {/* 트립 요약 */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              {/* TODO: 출시 후 next/image로 교체. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={trip.coverImageUrl}
                alt={trip.tripTitle}
                className="w-20 h-16 object-cover rounded-lg flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h1 className="font-bold text-gray-900 text-lg truncate">{trip.tripTitle}</h1>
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
            </div>

            {/* 진행률 바 */}
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1.5">
                <span className="font-medium text-gray-700">Progress</span>
                <span className="text-emerald-600 font-semibold">{trip.progressPercent}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-emerald-500 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${trip.progressPercent}%` }}
                />
              </div>
            </div>

            {/* 로그 업로드 CTA */}
            {logUploaded ? (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg border border-purple-200 text-sm text-purple-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                Travel log submitted — points credited after admin review.
              </div>
            ) : canUploadLog ? (
              <div className="mt-4 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                <p className="text-sm text-emerald-700 mb-2">
                  {trip.progressPercent === 100
                    ? "Trip complete! Share your experience to earn reward points after review."
                    : "Enjoying the trip? Share your progress — earn points after admin review."}
                </p>
                <Link href={`/dashboard/trip/${trip.id}/upload-log`}>
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                    <Upload className="w-3.5 h-3.5 mr-1.5" />
                    Upload Travel Log
                  </Button>
                </Link>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* 날짜별 체크리스트 */}
        <div className="space-y-4">
          {Object.entries(dayGroups)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([dayNum, dayItems]) => (
              <Card key={dayNum}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base text-gray-800">
                    Day {dayNum}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {dayItems.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-lg border p-3 transition-colors ${
                        item.isCompleted ? "bg-emerald-50 border-emerald-200" : "bg-white border-gray-200"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => handleToggleItem(item)}
                          disabled={savingItemId === item.id}
                          className="mt-0.5 flex-shrink-0 text-gray-400 hover:text-emerald-600 transition-colors disabled:opacity-50"
                          aria-label={item.isCompleted ? "Mark incomplete" : "Mark complete"}
                        >
                          {item.isCompleted ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            {item.time && (
                              <span className="text-xs text-gray-400">{item.time}</span>
                            )}
                            <Badge
                              className={`text-xs px-1.5 py-0 ${CATEGORY_COLORS[item.category] ?? "bg-gray-100 text-gray-600"}`}
                            >
                              {item.category}
                            </Badge>
                          </div>
                          <p
                            className={`text-sm font-medium mt-0.5 ${
                              item.isCompleted ? "line-through text-gray-400" : "text-gray-900"
                            }`}
                          >
                            {item.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                            {item.description}
                          </p>

                          {/* 비용 정보 */}
                          <div className="mt-2 flex items-center gap-3">
                            {item.estimatedCost != null && (
                              <span className="text-xs text-gray-400">
                                Est. ${item.estimatedCost}
                              </span>
                            )}
                            {item.isCompleted && (
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs text-gray-500">Actual:</span>
                                <span className="text-xs text-gray-400">$</span>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  defaultValue={item.actualCost ?? ""}
                                  placeholder="0.00"
                                  onBlur={(e) => handleActualCostBlur(item, e.target.value)}
                                  className="w-20 text-xs border border-gray-200 rounded px-1.5 py-0.5 focus:outline-none focus:border-emerald-400"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
        </div>
      </div>
    </main>
  );
}
