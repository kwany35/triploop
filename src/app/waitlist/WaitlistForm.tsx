"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DESTINATIONS, TRAVEL_STYLES, PRICE_RANGE_WILLINGNESS } from "@/lib/constants";

const schema = z.object({
  email: z.string().email("Please enter a valid email address"),
  desiredDestination: z.string().min(1, "Please select a destination"),
  travelStyle: z.string().min(1, "Please select your travel style"),
  willingness: z.string().min(1, "Please select an option"),
});

type FormData = z.infer<typeof schema>;

export function WaitlistForm() {
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setSubmitError(null);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Submission failed");
      setSubmitted(true);
    } catch {
      setSubmitError(
        "Something went wrong. Please try again."
      );
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 mb-5">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold mb-3">You&apos;re on the list!</h2>
        <p className="text-muted-foreground max-w-sm leading-relaxed">
          We&apos;ll notify you as soon as trips for your destination are
          available. Watch your inbox.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Email */}
      <div>
        <label className="text-sm font-medium mb-1.5 block">
          Email Address <span className="text-destructive">*</span>
        </label>
        <Input
          type="email"
          placeholder="you@example.com"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-xs text-destructive mt-1">{errors.email.message}</p>
        )}
      </div>

      {/* Destination */}
      <div>
        <label className="text-sm font-medium mb-1.5 block">
          Where are you traveling? <span className="text-destructive">*</span>
        </label>
        <select
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
          {...register("desiredDestination")}
        >
          <option value="">Select destination</option>
          {DESTINATIONS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
          <option value="other">Somewhere else</option>
        </select>
        {errors.desiredDestination && (
          <p className="text-xs text-destructive mt-1">
            {errors.desiredDestination.message}
          </p>
        )}
      </div>

      {/* Travel Style */}
      <div>
        <label className="text-sm font-medium mb-1.5 block">
          Your travel style <span className="text-destructive">*</span>
        </label>
        <select
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
          {...register("travelStyle")}
        >
          <option value="">Select style</option>
          {TRAVEL_STYLES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        {errors.travelStyle && (
          <p className="text-xs text-destructive mt-1">
            {errors.travelStyle.message}
          </p>
        )}
      </div>

      {/* Willingness to pay */}
      <div>
        <label className="text-sm font-medium mb-2 block">
          Would you pay $9–$29 for a creator-made mobile itinerary?{" "}
          <span className="text-destructive">*</span>
        </label>
        <div className="space-y-2">
          {PRICE_RANGE_WILLINGNESS.map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-3 rounded-lg border border-border/60 p-3 cursor-pointer hover:bg-muted/40 transition-colors has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-50"
            >
              <input
                type="radio"
                value={option.value}
                {...register("willingness")}
                className="accent-emerald-600"
              />
              <span className="text-sm">{option.label}</span>
            </label>
          ))}
        </div>
        {errors.willingness && (
          <p className="text-xs text-destructive mt-1">
            {errors.willingness.message}
          </p>
        )}
      </div>

      {submitError && (
        <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-4 py-3">
          {submitError}
        </p>
      )}

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-6"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            Joining...
          </>
        ) : (
          "Join the Waitlist"
        )}
      </Button>

      <p className="text-xs text-center text-muted-foreground">
        Free to join · No credit card · Unsubscribe anytime
      </p>
    </form>
  );
}
