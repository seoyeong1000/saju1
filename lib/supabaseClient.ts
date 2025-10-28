/**
 * Supabase 클라이언트 설정
 * 비개발자 초보자용: 이 파일은 lib/supabaseClient.ts에 저장하고,
 * 다른 파일에서 import해서 데이터베이스에 연결할 때 사용하세요
 */

import { createClient } from "@supabase/supabase-js";

// =====================================================
// 환경변수에서 Supabase 설정 가져오기
// =====================================================

// Supabase 프로젝트 URL과 익명 키
// 실제 배포시에는 .env.local 파일에 설정하세요:
// NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
// NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

// =====================================================
// Supabase 클라이언트 생성
// =====================================================

// 브라우저용 클라이언트 (클라이언트 사이드에서 사용)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 서버 사이드용 클라이언트 (API 라우트에서 사용)
// 서비스 롤 키가 필요한 경우 사용 (관리자 권한)
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// =====================================================
// 헬퍼 함수들
// =====================================================

/**
 * 클라이언트 사이드에서 사용할 수 있는지 확인
 */
export function isClientSide(): boolean {
  return typeof window !== "undefined";
}

/**
 * 서버 사이드에서 사용할 수 있는지 확인
 */
export function isServerSide(): boolean {
  return typeof window === "undefined";
}

/**
 * 환경변수가 제대로 설정되었는지 확인
 */
export function validateSupabaseConfig(): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!supabaseUrl) {
    errors.push("NEXT_PUBLIC_SUPABASE_URL 환경변수가 설정되지 않았습니다");
  }

  if (!supabaseAnonKey) {
    errors.push("NEXT_PUBLIC_SUPABASE_ANON_KEY 환경변수가 설정되지 않았습니다");
  }

  // URL 형식 검증
  if (supabaseUrl && !supabaseUrl.startsWith("https://")) {
    errors.push("SUPABASE_URL은 https://로 시작해야 합니다");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// =====================================================
// 타입 안전성을 위한 클라이언트 타입
// =====================================================

export type SupabaseClient = typeof supabase;
export type SupabaseAdminClient = typeof supabaseAdmin;
