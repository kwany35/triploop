export type TravelStyle =
  | "food"
  | "culture"
  | "nature"
  | "nightlife"
  | "budget"
  | "luxury"
  | "adventure"
  | "relaxation";

export interface Creator {
  id: string;
  username: string;
  name: string;
  bio: string;
  avatarUrl: string;
  country: string;
  socialLinks: {
    instagram?: string;
    tiktok?: string;
    youtube?: string;
  };
  followerCount: number;
  tripsPublished: number;
}

export interface TripDay {
  dayNumber: number;
  title: string;
  items: TripItem[];
}

export interface TripItem {
  id: string;
  time?: string;
  title: string;
  description: string;
  estimatedCost?: number;
  category: "food" | "transport" | "accommodation" | "activity" | "nightlife" | "tip";
}

export interface TravelerLog {
  id: string;
  buyerName: string;
  avatarUrl?: string;
  tripDate: string;
  rating: number;
  comment: string;
  photos: string[];
  actualCost: number;
}

export interface Trip {
  id: string;
  slug: string;
  title: string;
  destination: string;
  coverImageUrl: string;
  price: number;
  duration: number;
  travelStyles: TravelStyle[];
  shortDescription: string;
  fullDescription: string;
  creator: Creator;
  days: TripDay[];
  travelerLogs: TravelerLog[];
  rating: number;
  totalBuyers: number;
  isVerified: boolean;
  publishedAt: string;
}

export interface CreatorApplicationData {
  name: string;
  email: string;
  country: string;
  platform: string;
  socialLink: string;
  followerSize: string;
  mainDestinations: string;
  whySell: string;
}

export interface WaitlistData {
  email: string;
  desiredDestination: string;
  travelStyle: string;
  willingness: string;
}

// Phase 3: 구매 및 여행 추적 타입

export interface Purchase {
  id: string;
  email: string;
  tripId: string;
  tripSlug: string;
  buyerUuid: string;
  amountUsd: number;
  pointsUsed: number;
  status: "completed";
  createdAt: string;
}

export interface UserTrip {
  id: string;
  purchaseId: string;
  buyerUuid: string;
  tripSlug: string;
  tripTitle: string;
  tripDestination: string;
  tripDuration: number;
  coverImageUrl: string;
  status: "purchased" | "in_progress" | "completed" | "log_uploaded";
  progressPercent: number;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface UserTripItem {
  id: string;
  userTripId: string;
  dayNumber: number;
  itemId: string;
  title: string;
  description: string;
  time: string | null;
  category: "food" | "transport" | "accommodation" | "activity" | "nightlife" | "tip";
  estimatedCost: number | null;
  actualCost: number | null;
  isCompleted: boolean;
  createdAt: string;
}

export interface TripLog {
  id: string;
  userTripId: string;
  buyerUuid: string;
  rating: number;
  comment: string;
  actualTotalCost: number;
  photoUrls: string[];
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface PointTransaction {
  id: string;
  buyerUuid: string;
  amount: number;
  type: "earned_purchase" | "earned_log" | "used_discount";
  referenceId: string | null;
  description: string;
  createdAt: string;
}

export interface PointsSummary {
  balance: number;
  transactions: PointTransaction[];
}
