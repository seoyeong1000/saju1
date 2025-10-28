-- =====================================================
-- 사주 계산기용 데이터베이스 인덱스
-- 비개발자 초보자용: 이 파일은 Supabase SQL Editor에서 schema.sql 실행 후 실행하세요
-- =====================================================

-- 24절기 테이블 인덱스: 시간으로 검색할 때 빠르게 찾기
CREATE INDEX IF NOT EXISTS idx_ephemeris_jieqi_occurs_at_utc ON ephemeris_jieqi (occurs_at_utc);
CREATE INDEX IF NOT EXISTS idx_ephemeris_jieqi_greg_date ON ephemeris_jieqi (greg_date);
CREATE INDEX IF NOT EXISTS idx_ephemeris_jieqi_term_code ON ephemeris_jieqi (term_code);

-- 만세력 테이블 인덱스: 날짜로 검색할 때 빠르게 찾기
CREATE INDEX IF NOT EXISTS idx_ephemeris_calendar_date_utc ON ephemeris_calendar (date_utc);
CREATE INDEX IF NOT EXISTS idx_ephemeris_calendar_gz_year ON ephemeris_calendar (gz_year);
CREATE INDEX IF NOT EXISTS idx_ephemeris_calendar_gz_day ON ephemeris_calendar (gz_day);

-- 시간대별 간지 매핑 인덱스: 일간 간지와 시지로 검색할 때 빠르게 찾기
CREATE INDEX IF NOT EXISTS idx_ephemeris_hour_map_day_gz ON ephemeris_hour_map (day_gz);
CREATE INDEX IF NOT EXISTS idx_ephemeris_hour_map_lookup ON ephemeris_hour_map (day_gz, hour_branch);

-- 사주 보고서 테이블 인덱스: 시간순으로 검색할 때 빠르게 찾기
CREATE INDEX IF NOT EXISTS idx_saju_reports_created_at ON saju_reports (created_at);
CREATE INDEX IF NOT EXISTS idx_saju_reports_ip ON saju_reports (ip);

-- =====================================================
-- 성능 최적화를 위한 추가 인덱스들
-- =====================================================

-- 복합 인덱스: 날짜 범위 검색용 (월주 계산 시 사용)
CREATE INDEX IF NOT EXISTS idx_ephemeris_calendar_year_month ON ephemeris_calendar (date_utc, gz_month);

-- 부분 인덱스: 에러가 있는 로그만 검색
CREATE INDEX IF NOT EXISTS idx_saju_reports_errors ON saju_reports (created_at) WHERE error IS NOT NULL;
