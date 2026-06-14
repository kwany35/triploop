import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _anon: SupabaseClient | null = null;
let _service: SupabaseClient | null = null;

// 클라이언트(또는 anon) 권한 — 공개 데이터 조회만 사용.
// Why: 요청 시점 lazy 초기화로 빌드 단계 환경변수 부재를 우회.
export function getSupabase(): SupabaseClient {
  if (_anon) return _anon;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key || url === "your-supabase-url") {
    throw new Error(
      "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local"
    );
  }

  _anon = createClient(url, key);
  return _anon;
}

// 서버 라우트 전용. service_role key가 있으면 사용, 없으면 anon으로 fallback.
// Why: RLS가 anon에 너그러운 상태이므로, 진짜 권한 분리는 라우트에서 ownership 검증으로 확보하되,
// service_role이 설정된 운영 환경에서는 RLS 우회로 더 견고하게 동작.
export function getServiceSupabase(): SupabaseClient {
  if (_service) return _service;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (url && serviceKey) {
    _service = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    return _service;
  }

  // service_role 미설정 시 anon으로 폴백 (개발/검증 환경)
  return getSupabase();
}
