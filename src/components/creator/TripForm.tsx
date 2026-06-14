"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DayEditor, type DayDraft, type ItemDraft } from "./DayEditor";

export interface TripFormData {
  slug: string;
  title: string;
  destination: string;
  coverImageUrl: string;
  price: string;
  duration: string;
  travelStyles: string[];
  shortDescription: string;
  fullDescription: string;
  days: DayDraft[];
}

const TRAVEL_STYLES = [
  "food", "culture", "nature", "nightlife",
  "budget", "luxury", "adventure", "relaxation",
] as const;

function makeDefaultDays(): DayDraft[] {
  return [
    {
      dayNumber: 1,
      title: "Day 1",
      items: [
        {
          tempId: `1-0-${Date.now()}`,
          time: "",
          title: "",
          description: "",
          estimatedCost: "",
          category: "activity",
        } satisfies ItemDraft,
      ],
    },
  ];
}

export function makeDefaultFormData(): TripFormData {
  return {
    slug: "",
    title: "",
    destination: "",
    coverImageUrl: "",
    price: "",
    duration: "1",
    travelStyles: [],
    shortDescription: "",
    fullDescription: "",
    days: makeDefaultDays(),
  };
}

interface TripFormProps {
  initialValues: TripFormData;
  onSubmit: (data: TripFormData) => Promise<void>;
  submitLabel: string;
  isLoading: boolean;
}

export function TripForm({ initialValues, onSubmit, submitLabel, isLoading }: TripFormProps) {
  const [form, setForm] = useState<TripFormData>(initialValues);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof TripFormData>(key: K, value: TripFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleStyle(style: string) {
    set(
      "travelStyles",
      form.travelStyles.includes(style)
        ? form.travelStyles.filter((s) => s !== style)
        : [...form.travelStyles, style]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.title.trim()) return setError("Title is required.");
    if (!form.slug.trim()) return setError("URL slug is required.");
    if (!form.destination.trim()) return setError("Destination is required.");
    if (!form.price || parseFloat(form.price) < 0) return setError("Enter a valid price.");
    if (form.days.some((d) => d.items.some((i) => !i.title.trim()))) {
      return setError("All activity items must have a title.");
    }

    try {
      await onSubmit(form);
    } catch {
      setError("Something went wrong. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Basic Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            placeholder="Trip title"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              placeholder="Destination (e.g. Tokyo)"
              value={form.destination}
              onChange={(e) => set("destination", e.target.value)}
            />
            <Input
              placeholder="URL slug (e.g. tokyo-3day-food)"
              value={form.slug}
              onChange={(e) =>
                set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""))
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2">
              <span className="text-gray-500 text-sm flex-shrink-0">$</span>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="Price (USD)"
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min="1"
                placeholder="Duration (days)"
                value={form.duration}
                onChange={(e) => set("duration", e.target.value)}
              />
              <span className="text-gray-500 text-sm flex-shrink-0">days</span>
            </div>
          </div>
          <Input
            placeholder="Cover image URL (Unsplash recommended)"
            value={form.coverImageUrl}
            onChange={(e) => set("coverImageUrl", e.target.value)}
          />

          <div>
            <p className="text-sm text-gray-600 mb-2">Travel styles</p>
            <div className="flex flex-wrap gap-2">
              {TRAVEL_STYLES.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => toggleStyle(style)}
                  className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                    form.travelStyles.includes(style)
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white text-gray-600 border-gray-200 hover:border-emerald-300"
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <Textarea
            placeholder="Short description (1-2 sentences for the card)"
            value={form.shortDescription}
            onChange={(e) => set("shortDescription", e.target.value)}
            rows={2}
            className="resize-none"
          />
          <Textarea
            placeholder="Full description (shown on trip detail page)"
            value={form.fullDescription}
            onChange={(e) => set("fullDescription", e.target.value)}
            rows={4}
            className="resize-none"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Itinerary</CardTitle>
        </CardHeader>
        <CardContent>
          <DayEditor
            days={form.days}
            onChange={(days) => set("days", days)}
          />
        </CardContent>
      </Card>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">{error}</p>
      )}

      <Button
        type="submit"
        disabled={isLoading}
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-11"
      >
        {isLoading ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}
