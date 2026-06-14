import { NextRequest } from "next/server";
import { timingSafeEqual } from "crypto";

// admin 인증 단일 진입점.
// Why: env 미설정 시 빈 password로 통과되는 사고와 string === 비교의 timing 취약점을 동시에 차단.
export function verifyAdminKey(req: NextRequest): boolean {
  const key = req.headers.get("x-admin-key");
  const expected = process.env.ADMIN_PASSWORD;

  // env 미설정이면 어떤 키도 통과시키지 않음 (fail-closed)
  if (!expected || expected.length === 0) return false;
  if (!key || key.length === 0) return false;

  // 길이가 다르면 timingSafeEqual이 throw하므로 동일 길이 버퍼로 패딩 후 비교
  const max = Math.max(key.length, expected.length);
  const a = Buffer.alloc(max);
  const b = Buffer.alloc(max);
  a.write(key);
  b.write(expected);

  return timingSafeEqual(a, b) && key.length === expected.length;
}
