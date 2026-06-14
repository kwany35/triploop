"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Lock, Tag, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Trip } from "@/types";

const POINTS_PER_DOLLAR = 100;
const MAX_DISCOUNT_RATE = 0.30;
const LS_UUID_KEY = "tl_buyer_uuid";
const LS_EMAIL_KEY = "tl_buyer_email";

interface Props {
  trip: Trip;
}

export default function CheckoutForm({ trip }: Props) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [pointsBalance, setPointsBalance] = useState(0);
  const [applyPoints, setApplyPoints] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [buyerUuid, setBuyerUuid] = useState<string | null>(null);

  // fetchPointsBalance를 useEffect 전에 선언해 React 19의 use-before-declare 규칙 준수
  async function fetchPointsBalance(uuid: string) {
    try {
      const res = await fetch(`/api/points?uuid=${uuid}`);
      if (res.ok) {
        const json = await res.json() as { balance: number };
        setPointsBalance(json.balance);
      }
    } catch {
      // 포인트 조회 실패는 무시 (잔액 0으로 표시)
    }
  }

  useEffect(() => {
    // Why: 클라이언트 컴포넌트의 1회 mount-time read 패턴. SSR mismatch 없음.
    const storedUuid = localStorage.getItem(LS_UUID_KEY);
    const storedEmail = localStorage.getItem(LS_EMAIL_KEY);
    if (storedUuid) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBuyerUuid(storedUuid);
      if (storedEmail) {
        setEmail(storedEmail);
      }
      fetchPointsBalance(storedUuid);
    }
  }, []);

  const maxUsablePoints = Math.min(
    pointsBalance,
    Math.floor(trip.price * MAX_DISCOUNT_RATE * POINTS_PER_DOLLAR)
  );
  const pointsToUse = applyPoints ? maxUsablePoints : 0;
  const discount = pointsToUse / POINTS_PER_DOLLAR;
  const finalPrice = Math.max(0, trip.price - discount);

  function formatCardNumber(value: string) {
    return value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})/g, "$1 ").trim();
  }

  function formatExpiry(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email) return setError("Email is required.");
    const rawCard = cardNumber.replace(/\s/g, "");
    if (rawCard.length !== 16) return setError("Card number must be 16 digits.");
    if (!cardName) return setError("Name on card is required.");
    if (cardExpiry.length < 5) return setError("Enter a valid expiry date (MM/YY).");
    if (cardCvv.length < 3) return setError("CVV must be 3-4 digits.");

    setLoading(true);
    try {
      const res = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          tripSlug: trip.slug,
          pointsToUse,
          buyerUuid,
        }),
      });

      const json = await res.json() as {
        success?: boolean;
        buyerUuid?: string;
        userTripId?: string;
        finalAmount?: number;
        pointsEarned?: number;
        error?: string;
      };

      if (!res.ok) {
        setError(json.error ?? "Purchase failed. Please try again.");
        return;
      }

      // 로컬스토리지에 구매자 식별 정보 저장
      localStorage.setItem(LS_UUID_KEY, json.buyerUuid!);
      localStorage.setItem(LS_EMAIL_KEY, email);

      router.push(`/dashboard/trip/${json.userTripId}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6">
      {/* 여행 요약 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-gray-700">Order Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-4">
            {/* TODO: 출시 후 next/image로 교체. MVP에서는 외부 Unsplash URL 직렌더. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={trip.coverImageUrl}
              alt={trip.title}
              className="w-20 h-16 object-cover rounded-lg flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 truncate">{trip.title}</p>
              <p className="text-sm text-gray-500">{trip.destination} · {trip.duration} days</p>
              <p className="text-sm text-gray-500 mt-1">by {trip.creator.name}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="font-bold text-gray-900">${trip.price}</p>
            </div>
          </div>

          <div className="border-t mt-4 pt-4 space-y-2">
            {applyPoints && pointsToUse > 0 && (
              <div className="flex justify-between text-sm text-emerald-600">
                <span className="flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" />
                  Points discount ({pointsToUse} pts)
                </span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-gray-900">
              <span>Total</span>
              <span>${finalPrice.toFixed(2)}</span>
            </div>
          </div>

          {/* 포인트 적용 옵션 */}
          {pointsBalance > 0 && (
            <div className="mt-4 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-emerald-800">
                    You have {pointsBalance} points available
                  </p>
                  <p className="text-xs text-emerald-600 mt-0.5">
                    Apply {maxUsablePoints} pts → save ${(maxUsablePoints / POINTS_PER_DOLLAR).toFixed(2)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setApplyPoints(!applyPoints)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    applyPoints
                      ? "bg-emerald-600 text-white"
                      : "bg-white text-emerald-700 border border-emerald-300"
                  }`}
                >
                  {applyPoints ? "Applied" : "Apply"}
                </button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 결제 폼 */}
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-gray-700 flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Payment Details
              <Badge variant="secondary" className="ml-auto text-xs">
                <Lock className="w-3 h-3 mr-1" />
                Secure Mock Checkout
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <p className="text-xs text-gray-400 mt-1">Used to access your trip dashboard</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
              <Input
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                maxLength={19}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name on Card</label>
              <Input
                placeholder="John Doe"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expiry</label>
                <Input
                  placeholder="MM/YY"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                  maxLength={5}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                <Input
                  placeholder="123"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  maxLength={4}
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-md">{error}</p>
            )}

            <Button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-11"
              disabled={loading}
            >
              {loading ? (
                "Processing..."
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Pay ${finalPrice.toFixed(2)} — Get Instant Access
                </>
              )}
            </Button>

            <p className="text-xs text-center text-gray-400">
              This is a demo checkout. No real payment is processed.
            </p>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
