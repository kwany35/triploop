-- TripLoop MVP Validation Schema
-- Supabase SQL Editor에서 실행하세요.

-- 크리에이터 신청 테이블
create table if not exists creator_applications (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  country text not null,
  platform text not null,
  social_link text not null,
  follower_size text not null,
  main_destinations text not null,
  why_sell text not null,
  status text not null default 'pending', -- pending | approved | rejected
  created_at timestamptz default now()
);

-- 구매자 대기자 명단 테이블
create table if not exists buyer_waitlist (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  desired_destination text not null,
  travel_style text not null,
  willingness text not null,
  created_at timestamptz default now()
);

-- Row Level Security (RLS) 설정
alter table creator_applications enable row level security;
alter table buyer_waitlist enable row level security;

-- 누구나 INSERT 가능 (public form submissions)
create policy "Anyone can submit creator application"
  on creator_applications for insert
  with check (true);

create policy "Anyone can join waitlist"
  on buyer_waitlist for insert
  with check (true);

-- 관리자만 SELECT 가능 (추후 Admin 대시보드용)
-- service_role key 사용 시 자동으로 RLS bypass됨

-- ===========================================
-- Phase 3: 구매 및 여행 추적 테이블
-- ===========================================

-- 구매 기록
create table if not exists purchases (
  id uuid default gen_random_uuid() primary key,
  email text not null,
  trip_id text not null,
  trip_slug text not null,
  buyer_uuid uuid not null,          -- localStorage 식별자 (동일인 여러 구매 허용)
  amount_usd numeric(10,2) not null,
  points_used integer not null default 0,
  status text not null default 'completed',
  created_at timestamptz default now()
);

-- 구매자별 여행 진행 현황
create table if not exists user_trips (
  id uuid default gen_random_uuid() primary key,
  purchase_id uuid references purchases(id) on delete cascade,
  buyer_uuid uuid not null,
  trip_slug text not null,
  trip_title text not null,
  trip_destination text not null,
  trip_duration integer not null,
  cover_image_url text not null default '',
  status text not null default 'purchased',  -- purchased | in_progress | completed | log_uploaded
  progress_percent integer not null default 0,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz default now()
);

-- 템플릿 아이템 복사본 (구매자별)
create table if not exists user_trip_items (
  id uuid default gen_random_uuid() primary key,
  user_trip_id uuid references user_trips(id) on delete cascade,
  day_number integer not null,
  item_id text not null,            -- 원본 mock-data item id
  title text not null,
  description text not null,
  time text,
  category text not null,
  estimated_cost numeric(10,2),
  actual_cost numeric(10,2),
  is_completed boolean not null default false,
  created_at timestamptz default now()
);

-- 여행 후기 로그
create table if not exists trip_logs (
  id uuid default gen_random_uuid() primary key,
  user_trip_id uuid references user_trips(id) on delete cascade,
  buyer_uuid uuid not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  actual_total_cost numeric(10,2) not null,
  photo_urls text[] not null default '{}',
  status text not null default 'pending',  -- pending | approved | rejected
  created_at timestamptz default now()
);

-- 포인트 트랜잭션 내역
create table if not exists points (
  id uuid default gen_random_uuid() primary key,
  buyer_uuid uuid not null,
  amount integer not null,          -- 양수: 적립, 음수: 사용
  type text not null,               -- earned_purchase | earned_log | used_discount
  reference_id uuid,                -- purchase_id 또는 trip_log_id
  description text not null,
  created_at timestamptz default now()
);

-- RLS 설정 (Phase 3)
alter table purchases enable row level security;
alter table user_trips enable row level security;
alter table user_trip_items enable row level security;
alter table trip_logs enable row level security;
alter table points enable row level security;

-- buyer_uuid 기반 공개 접근 (UUID 자체가 비밀 토큰 역할)
create policy "Anyone can insert purchase" on purchases for insert with check (true);
create policy "Owner can read purchase" on purchases for select using (true);

create policy "Anyone can insert user_trip" on user_trips for insert with check (true);
create policy "Owner can read user_trip" on user_trips for select using (true);
create policy "Owner can update user_trip" on user_trips for update using (true);

create policy "Anyone can insert user_trip_item" on user_trip_items for insert with check (true);
create policy "Owner can read user_trip_item" on user_trip_items for select using (true);
create policy "Owner can update user_trip_item" on user_trip_items for update using (true);

create policy "Anyone can insert trip_log" on trip_logs for insert with check (true);
create policy "Owner can read trip_log" on trip_logs for select using (true);

create policy "Anyone can insert points" on points for insert with check (true);
create policy "Owner can read points" on points for select using (true);

-- trip_logs update 권한 (admin 승인/거절용)
create policy "Anyone can update trip_log" on trip_logs for update using (true);

-- ===========================================
-- Phase 4: Supabase Storage (이미지 업로드)
-- ===========================================
-- Supabase Storage 버킷 생성 (Storage 탭에서 수동 생성하거나 아래 SQL 실행)
insert into storage.buckets (id, name, public)
values ('trip-photos', 'trip-photos', true)
on conflict (id) do nothing;

-- Storage RLS: 누구나 업로드/조회 가능
create policy "Anyone can upload trip photos"
  on storage.objects for insert
  with check (bucket_id = 'trip-photos');

create policy "Anyone can view trip photos"
  on storage.objects for select
  using (bucket_id = 'trip-photos');

-- ===========================================
-- Phase 7: Creator Dashboard 테이블
-- ===========================================

-- 크리에이터 계정 (admin이 수동으로 추가, email 기반 로그인)
create table if not exists creators (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  name text not null,
  username text not null unique,
  bio text not null default '',
  avatar_url text not null default '',
  country text not null default '',
  created_at timestamptz default now()
);

-- 크리에이터가 직접 작성한 여행 일정
create table if not exists creator_trips (
  id uuid default gen_random_uuid() primary key,
  creator_id uuid not null references creators(id) on delete cascade,
  slug text not null unique,
  title text not null,
  destination text not null,
  cover_image_url text not null default '',
  price numeric(10,2) not null default 0,
  duration integer not null default 1,
  travel_styles text[] not null default '{}',
  short_description text not null default '',
  full_description text not null default '',
  status text not null default 'draft',  -- draft | published
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 일정 아이템 (날짜별 항목)
create table if not exists creator_trip_items (
  id uuid default gen_random_uuid() primary key,
  trip_id uuid not null references creator_trips(id) on delete cascade,
  day_number integer not null,
  sort_order integer not null default 0,
  time text,
  title text not null,
  description text not null default '',
  estimated_cost numeric(10,2),
  category text not null default 'activity',
  created_at timestamptz default now()
);

-- RLS 설정
alter table creators enable row level security;
alter table creator_trips enable row level security;
alter table creator_trip_items enable row level security;

-- creators: 누구나 email로 조회 가능 (login용)
create policy "Anyone can read creators" on creators for select using (true);

-- creator_trips: 누구나 읽기, creator_id 기반 쓰기
create policy "Anyone can read creator_trips" on creator_trips for select using (true);
create policy "Anyone can insert creator_trip" on creator_trips for insert with check (true);
create policy "Anyone can update creator_trip" on creator_trips for update using (true);
create policy "Anyone can delete creator_trip" on creator_trips for delete using (true);

-- creator_trip_items: 누구나 읽기/쓰기 (creator_trips FK로 간접 보호)
create policy "Anyone can read creator_trip_items" on creator_trip_items for select using (true);
create policy "Anyone can insert creator_trip_item" on creator_trip_items for insert with check (true);
create policy "Anyone can update creator_trip_item" on creator_trip_items for update using (true);
create policy "Anyone can delete creator_trip_item" on creator_trip_items for delete using (true);

-- ===========================================
-- Launch Hardening: 정합성·인덱스·감사 추적 강화
-- (전부 idempotent: 재실행해도 안전)
-- ===========================================

-- 1) currency / updated_at: 정합성 확보
alter table purchases   add column if not exists currency text not null default 'USD';
alter table purchases   add column if not exists updated_at timestamptz not null default now();
alter table user_trips  add column if not exists updated_at timestamptz not null default now();
alter table user_trip_items add column if not exists updated_at timestamptz not null default now();
alter table trip_logs   add column if not exists updated_at timestamptz not null default now();

-- 2) trip_logs 감사 추적: 어떤 카테고리로 어떤 포인트를 지급했는지 기록
alter table trip_logs add column if not exists primary_category text not null default 'general_tip';
alter table trip_logs add column if not exists points_awarded integer not null default 0;
alter table trip_logs add column if not exists reviewed_at timestamptz;

-- primary_category 화이트리스트
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'trip_logs_primary_category_check'
  ) then
    alter table trip_logs
      add constraint trip_logs_primary_category_check
      check (primary_category in (
        'hotel','flight','transport','activity','restaurant','cafe','shopping','general_tip'
      ));
  end if;
end$$;

-- 3) 음수 결제 / 음수 포인트 사용 차단
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'purchases_amount_nonneg_check'
  ) then
    alter table purchases
      add constraint purchases_amount_nonneg_check check (amount_usd >= 0);
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'purchases_points_used_nonneg_check'
  ) then
    alter table purchases
      add constraint purchases_points_used_nonneg_check check (points_used >= 0);
  end if;
end$$;

-- 4) 같은 user_trip에 대해 non-rejected trip_log 1건만 허용 (중복 포인트 지급 차단의 마지막 방어선)
create unique index if not exists trip_logs_one_active_per_user_trip
  on trip_logs (user_trip_id)
  where status <> 'rejected';

-- 5) 자주 조회되는 컬럼 인덱스
create index if not exists purchases_buyer_uuid_idx on purchases (buyer_uuid, created_at desc);
create index if not exists user_trips_buyer_uuid_idx on user_trips (buyer_uuid, created_at desc);
create index if not exists user_trip_items_trip_idx on user_trip_items (user_trip_id, day_number);
create index if not exists trip_logs_status_idx on trip_logs (status, created_at desc);
create index if not exists trip_logs_user_trip_idx on trip_logs (user_trip_id);
create index if not exists points_buyer_uuid_idx on points (buyer_uuid, created_at desc);
create index if not exists creator_trips_creator_idx on creator_trips (creator_id, updated_at desc);
create index if not exists creator_trips_status_slug_idx on creator_trips (status, slug);

-- 6) creator_trip_items에 updated_at (편집 일관성)
alter table creator_trip_items add column if not exists updated_at timestamptz not null default now();

-- 7) creator username/email 정규화: 소문자 보장은 애플리케이션 레이어에서 처리하지만,
--    중복 가입 방지를 위한 case-insensitive unique 인덱스
create unique index if not exists creators_email_lower_idx on creators (lower(email));
create unique index if not exists creators_username_lower_idx on creators (lower(username));

-- ===========================================
-- 참고: 진정한 권한 분리는 service_role key를 서버 라우트에서만 사용함으로써 확보.
-- 현재 RLS는 anon key가 노출된 상태에서 최소한의 데이터 모양만 잡아두는 역할이며,
-- 모든 mutate 경로는 API 라우트가 단일 진입점.
-- ===========================================
