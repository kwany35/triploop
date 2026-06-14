export const TRAVEL_STYLES = [
  { value: "food", label: "Food & Dining" },
  { value: "culture", label: "Culture & History" },
  { value: "nature", label: "Nature & Outdoors" },
  { value: "nightlife", label: "Nightlife" },
  { value: "budget", label: "Budget Travel" },
  { value: "luxury", label: "Luxury" },
  { value: "adventure", label: "Adventure" },
  { value: "relaxation", label: "Relaxation" },
] as const;

export const DESTINATIONS = ["Tokyo", "Seoul", "Bangkok"] as const;

export const SOCIAL_PLATFORMS = [
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "youtube", label: "YouTube" },
  { value: "blog", label: "Blog/Website" },
  { value: "other", label: "Other" },
] as const;

export const FOLLOWER_SIZES = [
  { value: "under_1k", label: "Under 1,000" },
  { value: "1k_10k", label: "1,000 – 10,000" },
  { value: "10k_50k", label: "10,000 – 50,000" },
  { value: "50k_100k", label: "50,000 – 100,000" },
  { value: "over_100k", label: "100,000+" },
] as const;

export const PRICE_RANGE_WILLINGNESS = [
  { value: "yes_definitely", label: "Yes, definitely ($9–$29 is fair)" },
  { value: "yes_if_quality", label: "Yes, if the content looks high quality" },
  { value: "maybe", label: "Maybe — depends on the destination" },
  { value: "no", label: "No, I wouldn't pay for a travel guide" },
] as const;

// ===========================================
// 결제 / 포인트 정책 상수
// Why: 매직넘버가 routes·components에 흩어져 정책 변경 시 정합성이 깨지지 않도록 한 곳에서 관리.
// ===========================================

export const POINTS_PER_DOLLAR = 100;     // 100 pts = $1 할인
export const MAX_DISCOUNT_RATE = 0.30;    // trip 가격의 최대 30%만 포인트로 할인
export const POINTS_EARN_RATE = 0.10;     // 구매 시 결제금액의 10% 적립
export const CURRENCY = "USD" as const;   // MVP는 USD 단일 통화

// Trip Log 카테고리 (admin 승인 시 포인트 지급 기준)
export const LOG_CATEGORIES = [
  "hotel",
  "flight",
  "transport",
  "activity",
  "restaurant",
  "cafe",
  "shopping",
  "general_tip",
] as const;

export type LogCategory = (typeof LOG_CATEGORIES)[number];

export const CATEGORY_POINTS: Record<LogCategory, number> = {
  hotel: 200,
  flight: 150,
  transport: 100,
  activity: 200,
  restaurant: 100,
  cafe: 80,
  shopping: 80,
  general_tip: 100,
};

export const REVIEW_LENGTH_BONUS_THRESHOLD = 100;   // comment 길이 100자 이상
export const REVIEW_LENGTH_BONUS_POINTS = 100;
export const ACTUAL_COST_BONUS_POINTS = 50;         // actual_total_cost > 0
export const MAX_POINTS_PER_LOG = 500;              // 승인된 trip log 1건당 상한

// 기존 user_trip_items 카테고리 → 신규 log category 매핑 (UX 추천용 기본값)
export const LEGACY_CATEGORY_TO_LOG_CATEGORY: Record<string, LogCategory> = {
  food: "restaurant",
  transport: "transport",
  accommodation: "hotel",
  activity: "activity",
  nightlife: "activity",
  tip: "general_tip",
};

// Trip Log 업로드 제약
export const MAX_PHOTOS_PER_LOG = 5;
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;
