/**
 * 사주(사주/팔자) 계산 로직
 * 비개발자 초보자용: 이 파일은 lib/saju/compute.ts에 저장하고, API에서 호출해서 사용하세요
 */

import { DateTime } from "luxon";
import { createClient } from "@supabase/supabase-js";
import {
  SajuInput,
  SajuOutput,
  Pillar,
  Ganzhi,
  Branch,
  Stem,
  CalendarInfo,
  JieqiInfo,
  HourMapInfo,
  Location,
  SajuOptions,
} from "./types";

// =====================================================
// 상수들
// =====================================================

/** 천간 순서 (십간) */
const STEMS: Stem[] = [
  "甲",
  "乙",
  "丙",
  "丁",
  "戊",
  "己",
  "庚",
  "辛",
  "壬",
  "癸",
];

/** 지지 순서 (십이지) */
const BRANCHES: Branch[] = [
  "子",
  "丑",
  "寅",
  "卯",
  "辰",
  "巳",
  "午",
  "未",
  "申",
  "酉",
  "戌",
  "亥",
];

/** 시간대별 지지 매핑 (23:00-00:59가 子時) */
const HOUR_BRANCH_MAP_MIDNIGHT: Record<number, Branch> = {
  23: "子",
  0: "子",
  1: "丑",
  2: "丑",
  3: "寅",
  4: "寅",
  5: "卯",
  6: "卯",
  7: "辰",
  8: "辰",
  9: "巳",
  10: "巳",
  11: "午",
  12: "午",
  13: "未",
  14: "未",
  15: "申",
  16: "申",
  17: "酉",
  18: "酉",
  19: "戌",
  20: "戌",
  21: "亥",
  22: "亥",
};

/** 시간대별 지지 매핑 (23:00가 亥時, 00:00-00:59가 子時) */
const HOUR_BRANCH_MAP_2300: Record<number, Branch> = {
  0: "子",
  1: "丑",
  2: "丑",
  3: "寅",
  4: "寅",
  5: "卯",
  6: "卯",
  7: "辰",
  8: "辰",
  9: "巳",
  10: "巳",
  11: "午",
  12: "午",
  13: "未",
  14: "未",
  15: "申",
  16: "申",
  17: "酉",
  18: "酉",
  19: "戌",
  20: "戌",
  21: "亥",
  22: "亥",
  23: "亥",
};

// =====================================================
// 헬퍼 함수들
// =====================================================

/**
 * 간지를 천간과 지지로 분리
 */
export function splitGanzhi(gz: Ganzhi): { stem: Stem; branch: Branch } {
  const stem = gz[0] as Stem;
  const branch = gz[1] as Branch;
  return { stem, branch };
}

/**
 * Pillar 객체 생성
 */
export function createPillar(gz: Ganzhi): Pillar {
  const { stem, branch } = splitGanzhi(gz);
  return { gz, stem, branch };
}

/**
 * 시간에서 지지(branch) 계산
 */
export function getHourBranch(
  hour: number,
  zishiSplit: "midnight" | "2300"
): Branch {
  const map =
    zishiSplit === "midnight" ? HOUR_BRANCH_MAP_MIDNIGHT : HOUR_BRANCH_MAP_2300;
  return map[hour] || "子"; // 기본값: 子
}

/**
 * 진정한 태양시 보정 계산 (단순 버전)
 * 실제로는 더 복잡한 계산이 필요하지만, 여기서는 기본적인 구현
 */
export function calculateTrueSolarOffset(
  dateTime: DateTime,
  location?: Location
): number {
  if (!location) return 0;

  // 경도에 따른 시간차 보정 (15도 = 1시간 = 60분)
  const longitudeOffset = (location.lon / 15) * 60;

  // 시간대 오프셋 (분 단위)
  const timezoneOffset = dateTime.offset;

  // Equation of Time은 데이터베이스에서 가져와야 하지만 여기서는 0으로 가정
  const eotMinutes = 0;

  // 보정 = 경도 보정 - 시간대 오프셋 + EOT
  return Math.round(longitudeOffset - timezoneOffset + eotMinutes);
}

// =====================================================
// 데이터베이스 조회 함수들
// =====================================================

/**
 * 특정 날짜의 만세력 정보 조회
 */
export async function getCalendarInfo(
  supabase: any,
  dateUtc: string
): Promise<CalendarInfo | null> {
  console.log("📅 만세력 정보 조회:", dateUtc);

  const { data, error } = await supabase
    .from("ephemeris_calendar")
    .select("*")
    .eq("date_utc", dateUtc)
    .single();

  if (error) {
    console.error("만세력 조회 에러:", error);
    return null;
  }

  return data;
}

/**
 * 특정 시간 주변의 절기 정보들 조회 (월주 계산용)
 */
export async function getNearbyJieqi(
  supabase: any,
  dateTime: DateTime,
  daysRange: number = 30
): Promise<JieqiInfo[]> {
  console.log("🌅 절기 정보 조회:", dateTime.toISO(), `±${daysRange}일`);

  const startDate = dateTime.minus({ days: daysRange }).toISODate();
  const endDate = dateTime.plus({ days: daysRange }).toISODate();

  const { data, error } = await supabase
    .from("ephemeris_jieqi")
    .select("*")
    .gte("greg_date", startDate)
    .lte("greg_date", endDate)
    .order("occurs_at_utc", { ascending: true });

  if (error) {
    console.error("절기 조회 에러:", error);
    return [];
  }

  return data || [];
}

/**
 * 시간대별 간지 매핑 조회
 */
export async function getHourGanzhi(
  supabase: any,
  dayGz: Ganzhi,
  hourBranch: Branch
): Promise<HourMapInfo | null> {
  console.log("⏰ 시간 간지 조회:", dayGz, hourBranch);

  const { data, error } = await supabase
    .from("ephemeris_hour_map")
    .select("*")
    .eq("day_gz", dayGz)
    .eq("hour_branch", hourBranch)
    .single();

  if (error) {
    console.error("시간 간지 조회 에러:", error);
    return null;
  }

  return data;
}

// =====================================================
// 사주 계산 메인 함수들
// =====================================================

/**
 * 연주(年柱) 계산
 */
export async function computeYearPillar(
  supabase: any,
  adjustedDateTime: DateTime
): Promise<Pillar> {
  console.log("🔢 연주 계산 시작");

  const dateStr = adjustedDateTime.toISODate();
  const calendarInfo = await getCalendarInfo(supabase, dateStr);

  if (!calendarInfo) {
    throw new Error(`연주 계산 실패: ${dateStr}의 만세력 데이터가 없습니다`);
  }

  console.log("✅ 연주 계산 완료:", calendarInfo.gz_year);
  return createPillar(calendarInfo.gz_year);
}

/**
 * 월주(月柱) 계산 - 절기 기반
 */
export async function computeMonthPillar(
  supabase: any,
  adjustedDateTime: DateTime
): Promise<Pillar> {
  console.log("🌙 월주 계산 시작");

  // 주변 절기들 조회
  const jieqiList = await getNearbyJieqi(supabase, adjustedDateTime, 60);

  if (jieqiList.length === 0) {
    throw new Error("월주 계산 실패: 절기 데이터가 없습니다");
  }

  // 현재 시간 기준으로 이전과 다음 절기 찾기
  const currentTime = adjustedDateTime.toUTC();
  let prevJieqi: JieqiInfo | null = null;
  let nextJieqi: JieqiInfo | null = null;

  for (const jieqi of jieqiList) {
    const jieqiTime = DateTime.fromISO(jieqi.occurs_at_utc).toUTC();

    if (jieqiTime <= currentTime) {
      prevJieqi = jieqi;
    } else if (!nextJieqi) {
      nextJieqi = jieqi;
      break;
    }
  }

  if (!prevJieqi) {
    throw new Error("월주 계산 실패: 이전 절기를 찾을 수 없습니다");
  }

  // 이전 절기가 발생한 날짜의 월주 사용
  const jieqiDateStr = DateTime.fromISO(prevJieqi.occurs_at_utc).toISODate();
  const calendarInfo = await getCalendarInfo(supabase, jieqiDateStr);

  if (!calendarInfo) {
    throw new Error(
      `월주 계산 실패: ${jieqiDateStr}의 만세력 데이터가 없습니다`
    );
  }

  console.log(
    "✅ 월주 계산 완료:",
    calendarInfo.gz_month,
    `(절기: ${prevJieqi.term_name_ko})`
  );
  return createPillar(calendarInfo.gz_month);
}

/**
 * 일주(日柱) 계산
 */
export async function computeDayPillar(
  supabase: any,
  adjustedDateTime: DateTime
): Promise<Pillar> {
  console.log("☀️ 일주 계산 시작");

  const dateStr = adjustedDateTime.toISODate();
  const calendarInfo = await getCalendarInfo(supabase, dateStr);

  if (!calendarInfo) {
    throw new Error(`일주 계산 실패: ${dateStr}의 만세력 데이터가 없습니다`);
  }

  console.log("✅ 일주 계산 완료:", calendarInfo.gz_day);
  return createPillar(calendarInfo.gz_day);
}

/**
 * 시주(時柱) 계산
 */
export async function computeHourPillar(
  supabase: any,
  adjustedDateTime: DateTime,
  dayGz: Ganzhi,
  zishiSplit: "midnight" | "2300"
): Promise<Pillar> {
  console.log("⏰ 시주 계산 시작");

  // 시간에서 지지 계산
  const hour = adjustedDateTime.hour;
  const hourBranch = getHourBranch(hour, zishiSplit);

  console.log(`시간 ${hour}시 → 지지: ${hourBranch}`);

  // 데이터베이스에서 시주 간지 조회
  const hourMapInfo = await getHourGanzhi(supabase, dayGz, hourBranch);

  if (!hourMapInfo) {
    throw new Error(
      `시주 계산 실패: ${dayGz} ${hourBranch}의 매핑 데이터가 없습니다`
    );
  }

  console.log("✅ 시주 계산 완료:", hourMapInfo.hour_gz);
  return createPillar(hourMapInfo.hour_gz);
}

// =====================================================
// 메인 사주 계산 함수
// =====================================================

/**
 * 사주 분석 메인 함수
 */
export async function computeSaju(input: SajuInput): Promise<SajuOutput> {
  console.log("🎯 사주 계산 시작:", input);

  // 옵션 기본값 설정
  const options: SajuOptions = {
    useTrueSolarTime: false,
    zishiSplit: "midnight",
    tradition: "kr_saju",
    ...input.options,
  };

  // Supabase 클라이언트 초기화 (환경변수에서 URL과 키를 가져와야 함)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase 환경변수가 설정되지 않았습니다");
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    // 입력 시간 파싱
    const birthDateTime = DateTime.fromISO(input.birthDateTime, {
      zone: input.timezone,
    });

    if (!birthDateTime.isValid) {
      throw new Error(`잘못된 날짜시간 형식: ${input.birthDateTime}`);
    }

    console.log("📅 입력 시간 파싱:", birthDateTime.toISO());

    // 진정한 태양시 보정 적용 (선택사항)
    let adjustedDateTime = birthDateTime;
    let trueSolarOffset = 0;

    if (options.useTrueSolarTime && input.location) {
      trueSolarOffset = calculateTrueSolarOffset(birthDateTime, input.location);
      adjustedDateTime = birthDateTime.plus({ minutes: trueSolarOffset });
      console.log(`🌞 진정한 태양시 보정: ${trueSolarOffset}분`);
    }

    // 연주 계산
    const yearPillar = await computeYearPillar(supabase, adjustedDateTime);

    // 월주 계산
    const monthPillar = await computeMonthPillar(supabase, adjustedDateTime);

    // 일주 계산
    const dayPillar = await computeDayPillar(supabase, adjustedDateTime);

    // 시주 계산 (일주가 필요)
    const hourPillar = await computeHourPillar(
      supabase,
      adjustedDateTime,
      dayPillar.gz,
      options.zishiSplit!
    );

    // 결과 구성
    const result: SajuOutput = {
      meta: {
        engineVersion: "v1.0",
        ruleVersion: "kr-cn-core@v1",
        kbVersion: "kb@v1",
        usedTrueSolarOffsetMinutes: trueSolarOffset,
        zishiSplit: options.zishiSplit!,
      },
      pillars: {
        year: yearPillar,
        month: monthPillar,
        day: dayPillar,
        hour: hourPillar,
      },
      options,
      citations: [
        "ephemeris_calendar",
        "ephemeris_jieqi",
        "ephemeris_hour_map",
      ],
    };

    console.log("✅ 사주 계산 완료");
    return result;
  } catch (error) {
    console.error("❌ 사주 계산 실패:", error);
    throw error;
  }
}
