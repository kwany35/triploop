"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TripForm, type TripFormData } from "@/components/creator/TripForm";
import type { DayDraft, ItemDraft } from "@/components/creator/DayEditor";

const LS_CREATOR_ID = "tl_creator_id";

interface RawItem {
  day_number: number;
  sort_order: number;
  time: string | null;
  title: string;
  description: string;
  estimated_cost: number | null;
  category: string;
}

interface RawTrip {
  slug: string;
  title: string;
  destination: string;
  cover_image_url: string;
  price: number;
  duration: number;
  travel_styles: string[];
  short_description: string;
  full_description: string;
}

function buildFormData(trip: RawTrip, items: RawItem[]): TripFormData {
  const dayMap = new Map<number, DayDraft>();

  for (const item of items) {
    if (!dayMap.has(item.day_number)) {
      dayMap.set(item.day_number, {
        dayNumber: item.day_number,
        title: `Day ${item.day_number}`,
        items: [],
      });
    }
    const draft: ItemDraft = {
      tempId: `${item.day_number}-${item.sort_order}-${Date.now()}`,
      time: item.time ?? "",
      title: item.title,
      description: item.description,
      estimatedCost: item.estimated_cost != null ? String(item.estimated_cost) : "",
      category: item.category,
    };
    dayMap.get(item.day_number)!.items.push(draft);
  }

  const days = Array.from(dayMap.values()).sort((a, b) => a.dayNumber - b.dayNumber);

  // 아이템이 없는 day가 있을 경우 빈 아이템 하나 추가
  const safeDays = days.length > 0
    ? days
    : [{ dayNumber: 1, title: "Day 1", items: [{ tempId: `1-0-${Date.now()}`, time: "", title: "", description: "", estimatedCost: "", category: "activity" }] }];

  return {
    slug: trip.slug,
    title: trip.title,
    destination: trip.destination,
    coverImageUrl: trip.cover_image_url,
    price: String(trip.price),
    duration: String(trip.duration),
    travelStyles: trip.travel_styles ?? [],
    shortDescription: trip.short_description,
    fullDescription: trip.full_description,
    days: safeDays,
  };
}

export default function EditTripPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.tripId as string;

  const [creatorId, setCreatorId] = useState<string | null>(null);
  const [initialValues, setInitialValues] = useState<TripFormData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const id = localStorage.getItem(LS_CREATOR_ID);
    if (!id) {
      router.replace("/creator-dashboard");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCreatorId(id);

    fetch(`/api/creator/trips/${tripId}`, {
      headers: { "x-creator-id": id },
    })
      .then((r) => r.json())
      .then((json: { trip?: RawTrip; items?: RawItem[]; error?: string }) => {
        if (json.error || !json.trip) {
          setFetchError(json.error ?? "Trip not found.");
          return;
        }
        setInitialValues(buildFormData(json.trip, json.items ?? []));
      })
      .catch(() => setFetchError("Failed to load trip."));
  }, [router, tripId]);

  async function handleSubmit(data: TripFormData) {
    if (!creatorId) return;
    setIsLoading(true);

    const items = data.days.flatMap((day) =>
      day.items.map((item, i) => ({
        dayNumber: day.dayNumber,
        sortOrder: i,
        time: item.time || undefined,
        title: item.title,
        description: item.description,
        estimatedCost: item.estimatedCost ? parseFloat(item.estimatedCost) : null,
        category: item.category,
      }))
    );

    const res = await fetch(`/api/creator/trips/${tripId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-creator-id": creatorId,
      },
      body: JSON.stringify({
        slug: data.slug,
        title: data.title,
        destination: data.destination,
        coverImageUrl: data.coverImageUrl,
        price: parseFloat(data.price) || 0,
        duration: parseInt(data.duration) || 1,
        travelStyles: data.travelStyles,
        shortDescription: data.shortDescription,
        fullDescription: data.fullDescription,
        items,
      }),
    });

    if (!res.ok) {
      const json = await res.json() as { error?: string };
      throw new Error(json.error ?? "Failed to update trip.");
    }

    router.push("/creator-dashboard");
  }

  if (fetchError) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{fetchError}</p>
          <Link href="/creator-dashboard">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </main>
    );
  }

  if (!initialValues) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-400">Loading trip...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-6">
          <Link href="/creator-dashboard">
            <Button variant="ghost" size="sm" className="text-gray-500">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-1">Edit Trip</h1>
        <p className="text-gray-500 mb-6">
          Changes are saved immediately. Publish when ready.
        </p>

        <TripForm
          initialValues={initialValues}
          onSubmit={handleSubmit}
          submitLabel="Save Changes"
          isLoading={isLoading}
        />
      </div>
    </main>
  );
}
