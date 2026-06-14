"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TripForm, makeDefaultFormData, type TripFormData } from "@/components/creator/TripForm";

const LS_CREATOR_ID = "tl_creator_id";

export default function NewTripPage() {
  const router = useRouter();
  const [creatorId, setCreatorId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const id = localStorage.getItem(LS_CREATOR_ID);
    if (!id) {
      router.replace("/creator-dashboard");
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCreatorId(id);
    }
  }, [router]);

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

    const res = await fetch("/api/creator/trips", {
      method: "POST",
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
      throw new Error(json.error ?? "Failed to create trip.");
    }

    router.push("/creator-dashboard");
  }

  if (!creatorId) return null;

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

        <h1 className="text-2xl font-bold text-gray-900 mb-1">Create New Trip</h1>
        <p className="text-gray-500 mb-6">
          Build your itinerary. Save as draft, publish when ready.
        </p>

        <TripForm
          initialValues={makeDefaultFormData()}
          onSubmit={handleSubmit}
          submitLabel="Save as Draft"
          isLoading={isLoading}
        />
      </div>
    </main>
  );
}
