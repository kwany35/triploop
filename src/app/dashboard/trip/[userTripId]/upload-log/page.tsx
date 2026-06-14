"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Star, Upload, ImageIcon, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LOG_CATEGORIES, type LogCategory } from "@/lib/constants";

const LS_UUID_KEY = "tl_buyer_uuid";
const MAX_PHOTOS = 5;
const RATING_LABELS = ["", "Poor", "Fair", "Good", "Great", "Amazing!"];

const CATEGORY_LABEL: Record<LogCategory, string> = {
  hotel: "Hotel / Stay",
  flight: "Flight",
  transport: "Transport",
  activity: "Activity / Attraction",
  restaurant: "Restaurant",
  cafe: "Cafe",
  shopping: "Shopping",
  general_tip: "General tip",
};

export default function UploadLogPage() {
  const params = useParams();
  const router = useRouter();
  const userTripId = params.userTripId as string;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uuid, setUuid] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [actualCost, setActualCost] = useState("");
  const [primaryCategory, setPrimaryCategory] = useState<LogCategory>("activity");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUuid(localStorage.getItem(LS_UUID_KEY));
  }, []);

  // 파일 변경 시 미리보기 URL 생성·해제
  useEffect(() => {
    const urls = selectedFiles.map((f) => URL.createObjectURL(f));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreviews(urls);
    return () => urls.forEach(URL.revokeObjectURL);
  }, [selectedFiles]);

  function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const added = Array.from(e.target.files ?? []);
    setSelectedFiles((prev) => [...prev, ...added].slice(0, MAX_PHOTOS));
    e.target.value = "";
  }

  function removeFile(index: number) {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!uuid) return setError("Session expired. Please repurchase the trip.");
    if (rating === 0) return setError("Please select a rating.");
    if (comment.trim().length < 10) return setError("Comment must be at least 10 characters.");
    if (!actualCost || parseFloat(actualCost) < 0) return setError("Enter your actual total spend.");

    setLoading(true);
    try {
      let photoUrls: string[] = [];

      if (selectedFiles.length > 0) {
        const fd = new FormData();
        fd.append("buyerUuid", uuid);
        selectedFiles.forEach((f) => fd.append("files", f));
        const uploadRes = await fetch("/api/upload", { method: "POST", body: fd });
        const uploadJson = await uploadRes.json() as { urls?: string[]; error?: string };
        if (!uploadRes.ok) {
          setError(uploadJson.error ?? "Photo upload failed.");
          return;
        }
        photoUrls = uploadJson.urls ?? [];
      }

      const res = await fetch("/api/trip-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userTripId,
          buyerUuid: uuid,
          rating,
          comment: comment.trim(),
          actualTotalCost: parseFloat(actualCost),
          photoUrls,
          primaryCategory,
        }),
      });

      const json = await res.json() as { success?: boolean; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to submit. Please try again.");
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 2500);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 px-4">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
          <Upload className="w-8 h-8 text-emerald-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Log Submitted!</h2>
        <p className="text-gray-500 text-center max-w-xs">Your travel log is under review. Points will be credited once an admin approves.</p>
        <p className="text-sm text-gray-400">Redirecting to dashboard...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-xl mx-auto px-4">
        <div className="mb-6">
          <Link href={`/dashboard/trip/${userTripId}`}>
            <Button variant="ghost" size="sm" className="text-gray-500">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Trip
            </Button>
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-1">Share Your Experience</h1>
        <p className="text-gray-500 mb-6">Help future travelers. Points are credited after admin review.</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">How was the trip?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="transition-transform hover:scale-110"
                    aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        star <= (hoverRating || rating)
                          ? "fill-amber-400 text-amber-400"
                          : "text-gray-200 fill-gray-200"
                      }`}
                    />
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <p className="text-sm text-gray-500 mt-2">{RATING_LABELS[rating]}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Main Category</CardTitle>
            </CardHeader>
            <CardContent>
              <select
                value={primaryCategory}
                onChange={(e) => setPrimaryCategory(e.target.value as LogCategory)}
                className="w-full border border-input bg-background rounded-md px-3 py-2 text-sm"
              >
                {LOG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABEL[c]}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1">
                Used to calculate your reward category after review.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Your Review</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="What did you love? Any tips for future travelers? What was different from the guide?"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={5}
                className="resize-none"
              />
              <p className="text-xs text-gray-400 mt-1">
                {comment.length} chars (min 10 · +100 pts bonus at 100)
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Total Actual Spend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="text-gray-500 font-medium">$</span>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 350.00"
                  value={actualCost}
                  onChange={(e) => setActualCost(e.target.value)}
                  className="max-w-[160px]"
                />
                <span className="text-sm text-gray-400">USD total for the trip</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Add Photos (optional)</CardTitle>
            </CardHeader>
            <CardContent>
              {previews.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {previews.map((src, i) => (
                    <div key={i} className="relative aspect-square">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="w-full h-full object-cover rounded-lg" />
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="absolute top-1 right-1 bg-black/50 rounded-full p-0.5 text-white hover:bg-black/70"
                        aria-label="Remove photo"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {selectedFiles.length < MAX_PHOTOS && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    multiple
                    className="hidden"
                    onChange={handleFilesChange}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-700 border border-dashed border-emerald-300 rounded-lg px-4 py-3 w-full justify-center hover:bg-emerald-50 transition-colors"
                  >
                    <ImageIcon className="w-4 h-4" />
                    {selectedFiles.length === 0
                      ? "Add photos from your trip"
                      : `Add more (${selectedFiles.length}/${MAX_PHOTOS})`}
                  </button>
                </>
              )}
              <p className="text-xs text-gray-400 mt-2">
                Max {MAX_PHOTOS} photos · 5MB each · JPEG, PNG, WebP, GIF
              </p>
            </CardContent>
          </Card>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">{error}</p>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-11"
          >
            {loading ? "Uploading & Submitting..." : "Submit for Review"}
          </Button>
        </form>
      </div>
    </main>
  );
}
