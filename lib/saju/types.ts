/**
 * 사주(사주/팔자) 계산기 타입 정의
 * 비개발자 초보자용: 이 파일은 lib/saju/types.ts에 저장하고, 다른 파일에서 import해서 사용하세요
 */

import { z } from "zod";

// =====================================================
// 기본 간지 타입들
// =====================================================

/** 천간 (10간) */
export type Stem =
  | "甲"
  | "乙"
  | "丙"
  | "丁"
  | "戊"
  | "己"
  | "庚"
  | "辛"
  | "壬"
  | "癸";

/** 지지 (12지) */
export type Branch =
  | "子"
  | "丑"
  | "寅"
  | "卯"
  | "辰"
  | "巳"
  | "午"
  | "未"
  | "申"
  | "酉"
  | "戌"
  | "亥";

/** 간지 (천간 + 지지) */
export type Ganzhi = string; // e.g., "甲子", "乙丑"

/** 사주 기둥 (연/월/일/시) */
export interface Pillar {
  /** 간지 (천간지지) */
  gz: Ganzhi;
  /** 천간 */
  stem: Stem;
  /** 지지 */
  branch: Branch;
}

/** 24절기 정보 */
export interface JieqiInfo {
  id: number;
  greg_date: string;
  term_code: number;
  term_name_zh: string;
  term_name_ko: string;
  occurs_at_utc: string;
  source?: string;
}

/** 만세력 달력 정보 */
export interface CalendarInfo {
  id: number;
  date_utc: string;
  gz_year: Ganzhi;
  gz_month: Ganzhi;
  gz_day: Ganzhi;
  lunar_year?: number;
  lunar_month?: number;
  lunar_day?: number;
  is_leap_month: boolean;
  eot_minutes?: number;
  notes?: string;
}

/** 시간대별 간지 매핑 */
export interface HourMapInfo {
  id: number;
  day_gz: Ganzhi;
  hour_branch: Branch;
  hour_gz: Ganzhi;
}

// =====================================================
// API 요청/응답 타입들
// =====================================================

/** 사용자 옵션 */
export interface SajuOptions {
  /** 진정한 태양시 사용 여부 (기본값: false) */
  useTrueSolarTime?: boolean;
  /** 자시 분할 방식 ('midnight' 또는 '2300', 기본값: 'midnight') */
  zishiSplit?: "midnight" | "2300";
  /** 전통 방식 ('kr_saju' | 'cn_bazi' | 'kr_cn_fusion', 기본값: 'kr_saju') */
  tradition?: "kr_saju" | "cn_bazi" | "kr_cn_fusion";
}

/** 위치 정보 (진정한 태양시 계산용) */
export interface Location {
  /** 위도 */
  lat: number;
  /** 경도 */
  lon: number;
}

/** 사주 분석 입력 */
export interface SajuInput {
  /** 생년월일시 (ISO 8601 형식, e.g., '1974-06-18T01:40:00') */
  birthDateTime: string;
  /** 시간대 (IANA 식별자, e.g., 'Asia/Seoul') */
  timezone: string;
  /** 위치 정보 (선택사항, 진정한 태양시 계산용) */
  location?: Location;
  /** 옵션들 */
  options?: SajuOptions;
}

/** 사주 분석 결과 메타 정보 */
export interface SajuMeta {
  /** 계산 엔진 버전 */
  engineVersion: string;
  /** 규칙 버전 */
  ruleVersion: string;
  /** 지식베이스 버전 */
  kbVersion: string;
  /** 사용된 진정한 태양시 보정 (분 단위) */
  usedTrueSolarOffsetMinutes: number;
  /** 사용된 자시 분할 방식 */
  zishiSplit: "midnight" | "2300";
}

/** 사주 분석 결과 */
export interface SajuOutput {
  /** 메타 정보 */
  meta: SajuMeta;
  /** 사주 기둥들 */
  pillars: {
    year: Pillar;
    month: Pillar;
    day: Pillar;
    hour: Pillar;
  };
  /** 사용된 옵션들 */
  options: SajuOptions;
  /** 데이터 출처 */
  citations: string[];
}

/** 사주 보고서 (데이터베이스 저장용) */
export interface SajuReport {
  id: string;
  created_at: string;
  ip?: string;
  input_json: SajuInput;
  result_json?: SajuOutput;
  engine_version: string;
  rule_version: string;
  kb_version: string;
  error?: string;
}

// =====================================================
// Zod 스키마들 (API 검증용)
// =====================================================

/** 위치 정보 Zod 스키마 */
export const LocationSchema = z.object({
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
});

/** 옵션 Zod 스키마 */
export const SajuOptionsSchema = z
  .object({
    useTrueSolarTime: z.boolean().optional().default(false),
    zishiSplit: z.enum(["midnight", "2300"]).optional().default("midnight"),
    tradition: z
      .enum(["kr_saju", "cn_bazi", "kr_cn_fusion"])
      .optional()
      .default("kr_saju"),
  })
  .optional()
  .default({});

/** 사주 분석 입력 Zod 스키마 */
export const SajuInputSchema = z.object({
  birthDateTime: z.string().datetime(), // ISO 8601 형식 검증
  timezone: z.string().min(1),
  location: LocationSchema.optional(),
  options: SajuOptionsSchema,
});

/** Pillar Zod 스키마 */
export const PillarSchema = z.object({
  gz: z.string().length(2),
  stem: z.string().length(1),
  branch: z.string().length(1),
});

/** 사주 분석 결과 Zod 스키마 */
export const SajuOutputSchema = z.object({
  meta: z.object({
    engineVersion: z.string(),
    ruleVersion: z.string(),
    kbVersion: z.string(),
    usedTrueSolarOffsetMinutes: z.number(),
    zishiSplit: z.enum(["midnight", "2300"]),
  }),
  pillars: z.object({
    year: PillarSchema,
    month: PillarSchema,
    day: PillarSchema,
    hour: PillarSchema,
  }),
  options: SajuOptionsSchema,
  citations: z.array(z.string()),
});

// =====================================================
// 유틸리티 타입들
// =====================================================

/** 간지 분해 결과 */
export interface GanzhiParts {
  stem: Stem;
  branch: Branch;
  gz: Ganzhi;
}

/** 시간대별 지지 계산 옵션 */
export interface HourBranchOptions {
  /** 자시 분할 방식 */
  zishiSplit: "midnight" | "2300";
}

/** 진정한 태양시 계산 결과 */
export interface TrueSolarTimeResult {
  /** 보정된 시간 (분) */
  offsetMinutes: number;
  /** 보정된 날짜시간 */
  adjustedDateTime: Date;
}
