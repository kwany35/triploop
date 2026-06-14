"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, Star, DollarSign, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface TripLogEntry {
  id: string;
  buyer_uuid: string;
  rating: number;
  comment: string;
  actual_total_cost: number;
  photo_urls: string[];
  primary_category: string;
  points_awarded: number;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  user_trips: {
    trip_title: string;
    trip_destination: string;
    trip_duration: number;
  } | null;
}

const STATUS_STYLES: Record<TripLogEntry["status"], string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
};

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [adminKey, setAdminKey] = useState<string | null>(null);
  const [logs, setLogs] = useState<TripLogEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/trip-logs", {
        headers: { "x-admin-key": password },
      });
      if (res.status === 401) {
        setError("Invalid password.");
        return;
      }
      const json = await res.json() as { logs?: TripLogEntry[] };
      setLogs(json.logs ?? []);
      setAdminKey(password);
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(logId: string, status: "approved" | "rejected") {
    if (!adminKey) return;
    setUpdating(logId);
    try {
      const res = await fetch(`/api/admin/trip-logs/${logId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify({ status }),
      });
      const json = await res.json() as { pointsAwarded?: number; error?: string };
      if (res.ok) {
        setLogs((prev) =>
          prev.map((l) =>
            l.id === logId
              ? { ...l, status, points_awarded: json.pointsAwarded ?? l.points_awarded }
              : l
          )
        );
      } else {
        alert(json.error ?? "Failed to update log.");
      }
    } finally {
      setUpdating(null);
    }
  }

  if (!adminKey) {
    return (
      <main className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-center text-lg">TripLoop Admin</CardTitle>
            <p className="text-sm text-gray-500 text-center">Trip log review dashboard</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                type="password"
                placeholder="Admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <Button type="submit" disabled={loading || !password} className="w-full">
                {loading ? "Verifying..." : "Enter Dashboard"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    );
  }

  const pending = logs.filter((l) => l.status === "pending").length;

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Trip Log Review</h1>
            <p className="text-sm text-gray-500 mt-0.5">{pending} pending · {logs.length} total</p>
          </div>
        </div>

        {logs.length === 0 ? (
          <p className="text-gray-400 text-center py-16">No trip logs submitted yet.</p>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <Card key={log.id}>
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <h2 className="font-semibold text-gray-900">
                        {log.user_trips?.trip_title ?? "Unknown Trip"}
                      </h2>
                      <p className="text-sm text-gray-500">
                        {log.user_trips?.trip_destination} · {log.user_trips?.trip_duration} days
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Buyer: {log.buyer_uuid.slice(0, 8)}... ·{" "}
                        {new Date(log.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className={STATUS_STYLES[log.status]}>{log.status}</Badge>
                  </div>

                  <div className="flex items-center gap-4 mb-3 flex-wrap">
                    <span className="flex items-center gap-1 text-sm text-amber-600 font-medium">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      {log.rating}/5
                    </span>
                    <span className="flex items-center gap-1 text-sm text-gray-600">
                      <DollarSign className="w-4 h-4" />
                      ${log.actual_total_cost} actual spend
                    </span>
                    <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
                      {log.primary_category}
                    </span>
                    {log.status === "approved" && log.points_awarded > 0 && (
                      <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                        +{log.points_awarded} pts
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 mb-3 line-clamp-4">
                    {log.comment}
                  </p>

                  {log.photo_urls.length > 0 && (
                    <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                      {log.photo_urls.map((url, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={i}
                          src={url}
                          alt={`Photo ${i + 1}`}
                          className="w-24 h-18 object-cover rounded-lg flex-shrink-0 border border-gray-200"
                        />
                      ))}
                    </div>
                  )}

                  {log.status === "pending" ? (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleAction(log.id, "approved")}
                        disabled={updating === log.id}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-1.5" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleAction(log.id, "rejected")}
                        disabled={updating === log.id}
                        className="text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <XCircle className="w-4 h-4 mr-1.5" />
                        Reject
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {log.status === "approved" ? "Approved" : "Rejected"} — no further action needed
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
