# TripLoop

**Creator-made travel routes, verified by real travelers.**

TripLoop is a global validation MVP for a travel itinerary marketplace. Creators publish day-by-day routes; buyers purchase and follow them; after the trip, buyers upload logs (photos, review, actual spend) to earn reward points.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript strict) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Database | Supabase (PostgreSQL + RLS) |
| Storage | Supabase Storage (`trip-photos` bucket) |
| Payment | Mock (no real payment — validation MVP) |
| Auth | localStorage UUID (buyers) / email lookup (creators) / env key (admin) |

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # 운영 권장. 미설정 시 anon으로 폴백.
ADMIN_PASSWORD=your-admin-password               # 비어 있으면 admin 로그인 실패(fail-closed).
```

### 3. Set up Supabase

Run the full `supabase-schema.sql` in your Supabase SQL Editor. This creates:

- `creator_applications` — creator sign-up form submissions
- `buyer_waitlist` — buyer waitlist entries
- `purchases` — mock checkout records
- `user_trips` — buyer trip progress
- `user_trip_items` — per-buyer checklist items copied from template
- `trip_logs` — post-trip reviews (pending admin approval)
- `points` — point ledger (earn/spend)
- `creators` — creator accounts (admin-managed)
- `creator_trips` — creator-authored itineraries
- `creator_trip_items` — itinerary items

Also creates the `trip-photos` Storage bucket with public read/write RLS.

### 4. Add a creator account (manual)

Insert a row into the `creators` table via Supabase dashboard:

```sql
insert into creators (email, name, username, bio, country)
values ('creator@example.com', 'Your Name', 'your_username', 'Your bio.', 'Country');
```

### 5. Run dev server

```bash
npm run dev
```

---

## Key Routes

### Public

| Route | Description |
|---|---|
| `/` | Landing page |
| `/explore` | Browse all trips |
| `/trip/[slug]` | Trip detail + buy button |
| `/creator/[username]` | Creator profile |
| `/apply-creator` | Creator application form |
| `/waitlist` | Buyer waitlist form |

### Buyer Flow

| Route | Description |
|---|---|
| `/checkout/[slug]` | Mock checkout (card UI + points discount) |
| `/dashboard` | Purchased trips list |
| `/dashboard/trip/[userTripId]` | Day-by-day checklist + actual cost tracking |
| `/dashboard/trip/[userTripId]/upload-log` | Post-trip log upload (photos, review, rating) |
| `/dashboard/rewards` | Points balance + transaction history |

### Creator Flow

| Route | Description |
|---|---|
| `/creator-dashboard` | Email login gate + trips list (publish/draft toggle) |
| `/creator-dashboard/trip/new` | Create new trip with itinerary builder |
| `/creator-dashboard/trip/[tripId]/edit` | Edit existing trip |

### Admin

| Route | Description |
|---|---|
| `/admin` | Password-gated log review dashboard (approve/reject) |

---

## API Routes

### Creator

| Method | Route | Description |
|---|---|---|
| POST | `/api/creator/auth` | Email login — returns creator profile |
| GET | `/api/creator/trips` | List creator's trips (`x-creator-id` header) |
| POST | `/api/creator/trips` | Create trip + items |
| GET | `/api/creator/trips/[tripId]` | Get trip + items |
| PUT | `/api/creator/trips/[tripId]` | Replace trip + items |
| PATCH | `/api/creator/trips/[tripId]/status` | Toggle draft/published |

### Buyer

| Method | Route | Description |
|---|---|---|
| POST | `/api/purchases` | Mock checkout |
| GET | `/api/user-trips` | List buyer's trips |
| GET | `/api/user-trips/[tripId]` | Trip detail + items |
| PATCH | `/api/user-trips/[tripId]/items` | Update checklist + progress |
| POST | `/api/trip-logs` | Submit post-trip log |
| GET | `/api/points` | Points balance + history |
| POST | `/api/upload` | Upload photos to Supabase Storage |

### Admin

| Method | Route | Description |
|---|---|---|
| GET | `/api/admin/trip-logs` | List all logs (`x-admin-key` header) |
| PATCH | `/api/admin/trip-logs/[logId]` | Approve or reject a log |

---

## Points System

| Event | Points |
|---|---|
| Purchase (instant) | 10% of paid amount (e.g. $19 → 190 pts) |
| Trip log approval | Category base + bonuses, capped at 500 pts/log |
| Redemption | 100 pts = $1 discount (max 30% of order) |

### Trip log approval categories (server-calculated)

| Category | Base |
|---|---|
| hotel | 200 |
| flight | 150 |
| transport | 100 |
| activity | 200 |
| restaurant | 100 |
| cafe | 80 |
| shopping | 80 |
| general_tip | 100 |

Bonuses (additive, still capped at 500 pts/log):
- Review text ≥ 100 chars → +100
- Actual cost > 0 → +50

Trip logs are saved as `pending`. Points are credited **only when an admin approves** the log. Once a log is `approved` or `rejected` it cannot be re-transitioned.

Hard rules enforced in DB/code:
- Points cannot be withdrawn as cash.
- Points cannot be transferred between buyers.
- Points cannot be sold.
- Negative purchase amounts and over-cap point usage are blocked server-side.

---

## Validation Goals

1. Will creators publish itineraries on the platform?
2. Will travelers pay $9–$29 for a mobile itinerary?
3. Will buyers upload real photos/costs/tips after the trip?
4. Do points/credits drive buyer engagement?
5. Do verified traveler logs increase purchase confidence?
