"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SOCIAL_PLATFORMS, FOLLOWER_SIZES } from "@/lib/constants";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  country: z.string().min(2, "Country is required"),
  platform: z.string().min(1, "Please select your main platform"),
  socialLink: z.string().url("Please enter a valid URL"),
  followerSize: z.string().min(1, "Please select your follower range"),
  mainDestinations: z
    .string()
    .min(5, "Please describe your main travel destinations"),
  whySell: z
    .string()
    .min(20, "Please tell us more about why you want to sell on TripLoop"),
});

type FormData = z.infer<typeof schema>;

export function CreatorApplicationForm() {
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
      const res = await fetch("/api/creator-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Submission failed");
      setSubmitted(true);
    } catch {
      setSubmitError(
        "Something went wrong. Please try again or email us directly."
      );
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 mb-5">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold mb-3">Application received!</h2>
        <p className="text-muted-foreground max-w-md leading-relaxed">
          Thanks for applying. We review every application personally and will
          reach out within 3–5 business days if it&apos;s a fit.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Name + Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium mb-1.5 block">
            Full Name <span className="text-destructive">*</span>
          </label>
          <Input placeholder="Your name" {...register("name")} />
          {errors.name && (
            <p className="text-xs text-destructive mt-1">{errors.name.message}</p>
          )}
        </div>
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
            <p className="text-xs text-destructive mt-1">
              {errors.email.message}
            </p>
          )}
        </div>
      </div>

      {/* Country */}
      <div>
        <label className="text-sm font-medium mb-1.5 block">
          Country <span className="text-destructive">*</span>
        </label>
        <Input placeholder="e.g. Japan, USA, South Korea" {...register("country")} />
        {errors.country && (
          <p className="text-xs text-destructive mt-1">{errors.country.message}</p>
        )}
      </div>

      {/* Platform + Follower size */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium mb-1.5 block">
            Main Platform <span className="text-destructive">*</span>
          </label>
          <select
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
            {...register("platform")}
          >
            <option value="">Select platform</option>
            {SOCIAL_PLATFORMS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
          {errors.platform && (
            <p className="text-xs text-destructive mt-1">
              {errors.platform.message}
            </p>
          )}
        </div>
        <div>
          <label className="text-sm font-medium mb-1.5 block">
            Follower Count <span className="text-destructive">*</span>
          </label>
          <select
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
            {...register("followerSize")}
          >
            <option value="">Select range</option>
            {FOLLOWER_SIZES.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          {errors.followerSize && (
            <p className="text-xs text-destructive mt-1">
              {errors.followerSize.message}
            </p>
          )}
        </div>
      </div>

      {/* Social Link */}
      <div>
        <label className="text-sm font-medium mb-1.5 block">
          Link to your best travel content{" "}
          <span className="text-destructive">*</span>
        </label>
        <Input
          placeholder="https://instagram.com/yourhandle"
          {...register("socialLink")}
        />
        {errors.socialLink && (
          <p className="text-xs text-destructive mt-1">
            {errors.socialLink.message}
          </p>
        )}
      </div>

      {/* Main Destinations */}
      <div>
        <label className="text-sm font-medium mb-1.5 block">
          Which destinations do you create content about?{" "}
          <span className="text-destructive">*</span>
        </label>
        <Input
          placeholder="e.g. Tokyo, Osaka, Kyoto"
          {...register("mainDestinations")}
        />
        {errors.mainDestinations && (
          <p className="text-xs text-destructive mt-1">
            {errors.mainDestinations.message}
          </p>
        )}
      </div>

      {/* Why sell */}
      <div>
        <label className="text-sm font-medium mb-1.5 block">
          Why do you want to sell travel guides on TripLoop?{" "}
          <span className="text-destructive">*</span>
        </label>
        <Textarea
          placeholder="Tell us about your travel expertise and what makes your routes unique..."
          rows={4}
          {...register("whySell")}
        />
        {errors.whySell && (
          <p className="text-xs text-destructive mt-1">
            {errors.whySell.message}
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
            Submitting...
          </>
        ) : (
          "Submit Creator Application"
        )}
      </Button>

      <p className="text-xs text-center text-muted-foreground">
        We review every application personally. You&apos;ll hear back within 3–5
        business days.
      </p>
    </form>
  );
}
