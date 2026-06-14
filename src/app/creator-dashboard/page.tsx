"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Edit2, Globe, FileText, LogOut } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const LS_CREATOR_ID = "tl_creator_id";
const LS_CREATOR_EMAIL = "tl_creator_email";
const LS_CREATOR_NAME = "tl_creator_name";

interface CreatorTrip {
  id: string;
  slug: string;
  title: string;
  destination: string;
  price: number;
  duration: number;
  status: "draft" | "published";
  updated_at: string;
}

interface CreatorProfile {
  id: string;
  email: string;
  name: string;
}

const STATUS_STYLES: Record<"draft" | "published", string> = {
  draft: "bg-gray-100 text-gray-600",
  published: "bg-emerald-100 text-emerald-700",
};

export default function CreatorDashboardPage() {
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [email, setEmail] = useState("");
  const [trips, setTrips] = useState<CreatorTrip[]>([]);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    const id = localStorage.getItem(LS_CREATOR_ID);
    const savedEmail = localStorage.getItem(LS_CREATOR_EMAIL);
    const name = localStorage.getItem(LS_CREATOR_NAME);
    if (id && savedEmail && name) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProfile({ id, email: savedEmail, name });
      fetchTrips(id);
    }
  }, []);

  async function fetchTrips(creatorId: string) {
    const res = await fetch("/api/creator/trips", {
      headers: { "x-creator-id": creatorId },
    });
    if (res.ok) {
      const json = await res.json() as { trips: CreatorTrip[] };
      setTrips(json.trips ?? []);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await fetch("/api/creator/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const json = await res.json() as { creator?: CreatorProfile; error?: string };
      if (!res.ok) {
        setLoginError(json.error ?? "Login failed.");
        return;
      }
      const c = json.creator!;
      localStorage.setItem(LS_CREATOR_ID, c.id);
      localStorage.setItem(LS_CREATOR_EMAIL, c.email);
      localStorage.setItem(LS_CREATOR_NAME, c.name);
      setProfile(c);
      fetchTrips(c.id);
    } catch {
      setLoginError("Connection error. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem(LS_CREATOR_ID);
    localStorage.removeItem(LS_CREATOR_EMAIL);
    localStorage.removeItem(LS_CREATOR_NAME);
    setProfile(null);
    setTrips([]);
  }

  async function toggleStatus(trip: CreatorTrip) {
    if (!profile) return;
    const newStatus = trip.status === "draft" ? "published" : "draft";
    setTogglingId(trip.id);
    try {
      const res = await fetch(`/api/creator/trips/${trip.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-creator-id": profile.id,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setTrips((prev) =>
          prev.map((t) => (t.id === trip.id ? { ...t, status: newStatus } : t))
        );
      }
    } finally {
      setTogglingId(null);
    }
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-center text-lg">Creator Login</CardTitle>
            <p className="text-sm text-gray-500 text-center">
              Enter your registered creator email
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
              />
              {loginError && (
                <p className="text-sm text-red-600">{loginError}</p>
              )}
              <Button
                type="submit"
                disabled={loginLoading || !email.trim()}
                className="w-full"
              >
                {loginLoading ? "Verifying..." : "Enter Dashboard"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-3xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Creator Dashboard
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Welcome back, {profile.name}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/creator-dashboard/trip/new">
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="w-4 h-4 mr-1.5" />
                New Trip
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {trips.length === 0 ? (
          <div className="text-center py-20">
            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 mb-4">No trips yet.</p>
            <Link href="/creator-dashboard/trip/new">
              <Button variant="outline">Create your first trip</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {trips.map((trip) => (
              <Card key={trip.id}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h2 className="font-semibold text-gray-900 truncate">
                          {trip.title}
                        </h2>
                        <Badge className={STATUS_STYLES[trip.status]}>
                          {trip.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500">
                        {trip.destination} · {trip.duration} days · ${trip.price}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleStatus(trip)}
                        disabled={togglingId === trip.id}
                        className={
                          trip.status === "draft"
                            ? "text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                            : "text-gray-500"
                        }
                      >
                        <Globe className="w-3.5 h-3.5 mr-1" />
                        {trip.status === "draft" ? "Publish" : "Unpublish"}
                      </Button>
                      <Link href={`/creator-dashboard/trip/${trip.id}/edit`}>
                        <Button size="sm" variant="ghost">
                          <Edit2 className="w-3.5 h-3.5 mr-1" />
                          Edit
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
