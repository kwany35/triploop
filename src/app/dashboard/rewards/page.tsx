"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Gift, TrendingUp, Minus, Plus, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { PointTransaction } from "@/types";

const LS_UUID_KEY = "tl_buyer_uuid";

const TYPE_CONFIG = {
  earned_purchase: { icon: Plus, color: "text-emerald-600", label: "Purchase Reward" },
  earned_log: { icon: TrendingUp, color: "text-blue-600", label: "Log Upload Reward" },
  used_discount: { icon: Minus, color: "text-gray-500", label: "Points Used" },
} as const;

interface PointsResponse {
  balance?: number;
  transactions?: PointTransaction[];
}

export default function RewardsPage() {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<PointTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const uuid = localStorage.getItem(LS_UUID_KEY);
    if (!uuid) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    fetch(`/api/points?uuid=${uuid}`)
      .then((r) => r.json())
      .then((json: PointsResponse) => {
        setBalance(json.balance ?? 0);
        setTransactions(json.transactions ?? []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-2xl mx-auto px-4">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="text-gray-500">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Dashboard
            </Button>
          </Link>
        </div>

        {/* 잔액 카드 */}
        <Card className="mb-6 bg-gradient-to-br from-emerald-600 to-emerald-700 text-white border-0">
          <CardContent className="pt-6 pb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <p className="text-emerald-100 text-sm">TripLoop Points</p>
                <p className="text-sm text-emerald-200">1 point = $0.01 discount</p>
              </div>
            </div>
            {loading ? (
              <p className="text-3xl font-bold">—</p>
            ) : (
              <>
                <p className="text-4xl font-bold">{balance.toLocaleString()}</p>
                <p className="text-emerald-200 text-sm mt-1">
                  ≈ ${(balance / 100).toFixed(2)} value
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {/* 포인트 적립 방법 */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">How to Earn Points</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                <Plus className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Purchase a Trip</p>
                <p className="text-xs text-gray-500">Earn 10% of purchase price in points</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Upload a Travel Log</p>
                <p className="text-xs text-gray-500">Earn 500 bonus points after your trip</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 거래 내역 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Transaction History</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-gray-400 text-center py-4">Loading...</p>
            ) : transactions.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">
                No transactions yet. Purchase your first trip to earn points!
              </p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {transactions.map((tx) => {
                  const cfg = TYPE_CONFIG[tx.type] ?? TYPE_CONFIG.earned_purchase;
                  const IconComponent = cfg.icon;
                  const isPositive = tx.amount > 0;
                  return (
                    <li key={tx.id} className="py-3 flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          isPositive ? "bg-emerald-50" : "bg-gray-100"
                        }`}
                      >
                        <IconComponent className={`w-4 h-4 ${cfg.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{cfg.label}</p>
                        <p className="text-xs text-gray-400 truncate">{tx.description}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p
                          className={`text-sm font-semibold ${
                            isPositive ? "text-emerald-600" : "text-gray-500"
                          }`}
                        >
                          {isPositive ? "+" : ""}
                          {tx.amount} pts
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
