/**
 * 사주 분석 API 엔드포인트
 * 비개발자 초보자용: 이 파일은 app/api/saju/analyze/route.ts에 저장하고,
 * POST 요청을 받아서 사주를 계산해서 반환합니다
 */

import { NextRequest, NextResponse } from "next/server";
import { computeSaju } from "@/lib/saju/compute";
import { SajuInputSchema, SajuInput } from "@/lib/saju/types";
import { supabaseAdmin } from "@/lib/supabaseClient";

// =====================================================
// API 엔드포인트 핸들러
// =====================================================

/**
 * POST /api/saju/analyze
 * 사주 분석 요청 처리
 */
export async function POST(request: NextRequest) {
  console.log("📨 사주 분석 API 요청 받음");

  try {
    // 요청 본문 파싱
    const body = await request.json();
    console.log("📋 요청 데이터:", body);

    // 입력 검증 (Zod 스키마 사용)
    const validationResult = SajuInputSchema.safeParse(body);

    if (!validationResult.success) {
      console.error("❌ 입력 검증 실패:", validationResult.error.format());

      return NextResponse.json(
        {
          error: "입력 데이터가 올바르지 않습니다",
          details: validationResult.error.format(),
        },
        { status: 400 }
      );
    }

    const input: SajuInput = validationResult.data;

    // 사주 계산 실행
    console.log("🔄 사주 계산 시작...");
    const result = await computeSaju(input);
    console.log("✅ 사주 계산 완료");

    // 요청 로깅 (선택사항)
    try {
      await logSajuRequest(input, result, request);
      console.log("📝 요청 로깅 완료");
    } catch (logError) {
      console.warn("⚠️ 로깅 실패 (계산 결과에는 영향 없음):", logError);
    }

    // 성공 응답 반환
    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("❌ 사주 계산 중 에러 발생:", error);

    // 에러 로깅
    try {
      const body = await request.json().catch(() => null);
      await logSajuRequest(body, null, request, error as Error);
    } catch (logError) {
      console.warn("⚠️ 에러 로깅 실패:", logError);
    }

    // 에러 응답 반환
    const errorMessage =
      error instanceof Error ? error.message : "알 수 없는 에러가 발생했습니다";

    return NextResponse.json(
      {
        error: "사주 계산에 실패했습니다",
        message: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/saju/analyze - 지원하지 않는 메서드
 */
export async function GET() {
  return NextResponse.json(
    {
      error: "GET 메서드는 지원하지 않습니다. POST를 사용하세요.",
      example: {
        birthDateTime: "1974-06-18T01:40:00",
        timezone: "Asia/Seoul",
        location: { lat: 37.5665, lon: 126.978 },
        options: {
          useTrueSolarTime: false,
          zishiSplit: "midnight",
          tradition: "kr_saju",
        },
      },
    },
    { status: 405 }
  );
}

// =====================================================
// 헬퍼 함수들
// =====================================================

/**
 * 사주 요청/응답을 데이터베이스에 로깅
 */
async function logSajuRequest(
  input: any,
  result: any,
  request: NextRequest,
  error?: Error
) {
  try {
    // IP 주소 추출 (프록시 뒤에 있을 수 있음)
    const ip =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "unknown";

    // 로그 데이터 구성
    const logData = {
      ip: ip,
      input_json: input,
      result_json: result,
      error: error?.message,
      engine_version: "v1.0",
      rule_version: "kr-cn-core@v1",
      kb_version: "kb@v1",
    };

    // 데이터베이스에 저장
    const { error: dbError } = await supabaseAdmin
      .from("saju_reports")
      .insert([logData]);

    if (dbError) {
      throw dbError;
    }
  } catch (logError) {
    console.error("로깅 중 에러:", logError);
    // 로깅 실패는 API 응답에 영향을 주지 않음
  }
}

// =====================================================
// API 설정
// =====================================================

// API 제한 설정 (필요시)
export const maxDuration = 30; // 30초 타임아웃
export const dynamic = "force-dynamic"; // 캐시 비활성화
