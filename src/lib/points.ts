// 포인트 계산 로직 단일 진입점.
// Why: 클라이언트가 points_awarded 값을 결정하지 못하도록 서버 전용 계산을 격리.
// admin trip-log 승인 라우트에서만 호출하며, 정책 변경 시 이 파일만 수정.

import {
  CATEGORY_POINTS,
  REVIEW_LENGTH_BONUS_THRESHOLD,
  REVIEW_LENGTH_BONUS_POINTS,
  ACTUAL_COST_BONUS_POINTS,
  MAX_POINTS_PER_LOG,
  type LogCategory,
  LOG_CATEGORIES,
} from "./constants";

export interface LogPointsInput {
  primaryCategory: string;          // DB에 저장된 raw 값
  commentLength: number;
  actualTotalCost: number;
}

export interface LogPointsBreakdown {
  base: number;                     // 카테고리 베이스
  reviewBonus: number;              // 100자 이상 보너스
  actualCostBonus: number;          // 실제 비용 입력 보너스
  total: number;                    // 최종 지급 포인트 (MAX_POINTS_PER_LOG 상한 적용)
  cappedAt: boolean;                // 상한에 걸렸는지 (감사 로그용)
}

function isLogCategory(value: string): value is LogCategory {
  return (LOG_CATEGORIES as readonly string[]).includes(value);
}

export function calculateLogPoints(input: LogPointsInput): LogPointsBreakdown {
  // 미정의 카테고리는 0점 처리 (위변조 차단)
  const base = isLogCategory(input.primaryCategory)
    ? CATEGORY_POINTS[input.primaryCategory]
    : 0;

  const reviewBonus =
    input.commentLength >= REVIEW_LENGTH_BONUS_THRESHOLD ? REVIEW_LENGTH_BONUS_POINTS : 0;

  const actualCostBonus = input.actualTotalCost > 0 ? ACTUAL_COST_BONUS_POINTS : 0;

  const raw = base + reviewBonus + actualCostBonus;
  const total = Math.min(raw, MAX_POINTS_PER_LOG);

  return {
    base,
    reviewBonus,
    actualCostBonus,
    total,
    cappedAt: raw > MAX_POINTS_PER_LOG,
  };
}
