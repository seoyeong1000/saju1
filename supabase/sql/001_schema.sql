-- =====================================================
-- 사주(사주/팔자) 계산기용 Supabase 데이터베이스 스키마
-- 비개발자 초보자용: 이 파일은 Supabase SQL Editor에 복사해서 실행하세요
-- =====================================================

-- 1) 24절기 테이블: 절기(節氣) 발생 시간들을 저장 (UTC 기준)
-- 이 테이블은 월주(月柱)를 계산할 때 사용됩니다
CREATE TABLE IF NOT EXISTS ephemeris_jieqi (
  id BIGSERIAL PRIMARY KEY,
  greg_date DATE NOT NULL,                       -- 절기가 발생하는 날짜 (YYYY-MM-DD)
  term_code SMALLINT NOT NULL CHECK (term_code BETWEEN 1 AND 24), -- 절기 코드 (立春=1, 雨水=2 ... 大寒=24)
  term_name_zh TEXT NOT NULL,                    -- 중국어 절기 이름
  term_name_ko TEXT NOT NULL,                    -- 한국어 절기 이름
  occurs_at_utc TIMESTAMPTZ NOT NULL,           -- 절기가 발생하는 정확한 UTC 시간
  source TEXT                                    -- 데이터 출처
);

-- 2) 만세력(萬歲曆) 테이블: 날짜별 간지 정보
-- 이 테이블은 연주, 월주, 일주를 계산할 때 사용됩니다
CREATE TABLE IF NOT EXISTS ephemeris_calendar (
  id BIGSERIAL PRIMARY KEY,
  date_utc DATE NOT NULL UNIQUE,                -- UTC 날짜 (YYYY-MM-DD)
  gz_year TEXT NOT NULL,                         -- 연간 간지 (甲子..癸亥)
  gz_month TEXT NOT NULL,                        -- 월간 간지 (甲子..癸亥)
  gz_day TEXT NOT NULL,                          -- 일간 간지 (甲子..癸亥)
  lunar_year INT,                                -- 음력 연도
  lunar_month INT,                               -- 음력 월
  lunar_day INT,                                 -- 음력 일
  is_leap_month BOOLEAN DEFAULT FALSE,           -- 윤달 여부
  eot_minutes SMALLINT,                          -- 시차 보정 (Equation of Time, 분 단위)
  notes TEXT                                     -- 추가 메모
);

-- 3) 시간대별 간지 매핑 테이블: 시주 계산용
-- 이 테이블은 일간 간지와 시간에 따라 시주를 결정할 때 사용됩니다
CREATE TABLE IF NOT EXISTS ephemeris_hour_map (
  id BIGSERIAL PRIMARY KEY,
  day_gz TEXT NOT NULL,                          -- 일간 간지 (e.g., 甲子)
  hour_branch TEXT NOT NULL,                     -- 시지 (子..亥)
  hour_gz TEXT NOT NULL,                         -- 시주 간지 (e.g., 甲子)
  UNIQUE(day_gz, hour_branch)                    -- 중복 방지
);

-- 4) 사주 분석 요청/응답 로그 테이블
-- 사용자 요청을 기록하고 결과를 저장합니다
CREATE TABLE IF NOT EXISTS saju_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  ip TEXT,                                       -- 요청자 IP (선택사항)
  input_json JSONB NOT NULL,                     -- 입력 데이터
  result_json JSONB,                             -- 결과 데이터
  engine_version TEXT DEFAULT 'v1.0',            -- 계산 엔진 버전
  rule_version TEXT DEFAULT 'kr-cn-core@v1',     -- 규칙 버전
  kb_version TEXT DEFAULT 'kb@v1',               -- 지식베이스 버전
  error TEXT                                     -- 에러 메시지
);

-- =====================================================
-- 보안 설정 (RLS: Row Level Security)
-- =====================================================

-- 만세력 데이터는 공개 읽기 전용
ALTER TABLE ephemeris_jieqi ENABLE ROW LEVEL SECURITY;
ALTER TABLE ephemeris_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE ephemeris_hour_map ENABLE ROW LEVEL SECURITY;

-- 익명 사용자도 읽기 가능
CREATE POLICY "만세력_데이터_공개읽기" ON ephemeris_jieqi FOR SELECT USING (true);
CREATE POLICY "달력_데이터_공개읽기" ON ephemeris_calendar FOR SELECT USING (true);
CREATE POLICY "시간매핑_데이터_공개읽기" ON ephemeris_hour_map FOR SELECT USING (true);

-- 사주 분석 로그는 익명 사용자가 삽입만 가능 (읽기는 불가)
ALTER TABLE saju_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "사주로그_익명삽입" ON saju_reports FOR INSERT WITH CHECK (true);

-- =====================================================
-- 기본 데이터 샘플 (실제 운영시에는 CSV import로 대체)
-- =====================================================

-- 시간대별 간지 매핑 샘플 (甲子日 기준)
INSERT INTO ephemeris_hour_map (day_gz, hour_branch, hour_gz) VALUES
('甲子', '子', '甲子'), ('甲子', '丑', '乙丑'), ('甲子', '寅', '丙寅'), ('甲子', '卯', '丁卯'),
('甲子', '辰', '戊辰'), ('甲子', '巳', '己巳'), ('甲子', '午', '庚午'), ('甲子', '未', '辛未'),
('甲子', '申', '壬申'), ('甲子', '酉', '癸酉'), ('甲子', '戌', '甲戌'), ('甲子', '亥', '乙亥')
ON CONFLICT (day_gz, hour_branch) DO NOTHING;

-- 24절기 샘플 데이터 (2024년 기준)
INSERT INTO ephemeris_jieqi (greg_date, term_code, term_name_zh, term_name_ko, occurs_at_utc) VALUES
('2024-02-04', 1, '立春', '입춘', '2024-02-04 11:13:00+00'),
('2024-02-19', 2, '雨水', '우수', '2024-02-19 09:12:00+00'),
('2024-03-05', 3, '驚蟄', '경칩', '2024-03-05 22:23:00+00'),
('2024-03-20', 4, '春分', '춘분', '2024-03-20 21:06:00+00'),
('2024-04-05', 5, '清明', '청명', '2024-04-05 02:23:00+00'),
('2024-04-20', 6, '穀雨', '곡우', '2024-04-20 12:14:00+00'),
('2024-05-05', 7, '立夏', '입하', '2024-05-05 23:57:00+00'),
('2024-05-21', 8, '小滿', '소만', '2024-05-21 08:59:00+00'),
('2024-06-06', 9, '芒種', '망종', '2024-06-06 15:04:00+00'),
('2024-06-21', 10, '夏至', '하지', '2024-06-21 18:51:00+00'),
('2024-07-07', 11, '小暑', '소서', '2024-07-07 04:15:00+00'),
('2024-07-22', 12, '大暑', '대서', '2024-07-22 17:44:00+00'),
('2024-08-07', 13, '立秋', '입추', '2024-08-07 10:53:00+00'),
('2024-08-23', 14, '處暑', '처서', '2024-08-23 02:09:00+00'),
('2024-09-07', 15, '白露', '백로', '2024-09-07 15:17:00+00'),
('2024-09-22', 16, '秋分', '추분', '2024-09-22 20:44:00+00'),
('2024-10-08', 17, '寒露', '한로', '2024-10-08 09:39:00+00'),
('2024-10-23', 18, '霜降', '상강', '2024-10-23 20:21:00+00'),
('2024-11-07', 19, '立冬', '입동', '2024-11-07 22:35:00+00'),
('2024-11-22', 20, '小雪', '소설', '2024-11-22 11:21:00+00'),
('2024-12-07', 21, '大雪', '대설', '2024-12-07 13:20:00+00'),
('2024-12-21', 22, '冬至', '동지', '2024-12-21 23:20:00+00'),
('2025-01-05', 23, '小寒', '소한', '2025-01-05 20:02:00+00'),
('2025-01-20', 24, '大寒', '대한', '2025-01-20 15:29:00+00')
ON CONFLICT DO NOTHING;

-- 만세력 샘플 데이터 (2024년 일부)
INSERT INTO ephemeris_calendar (date_utc, gz_year, gz_month, gz_day, lunar_year, lunar_month, lunar_day, is_leap_month, eot_minutes) VALUES
('2024-01-01', '癸卯', '壬子', '庚午', 2023, 11, 21, false, 7),
('2024-01-02', '癸卯', '壬子', '辛未', 2023, 11, 22, false, 7),
('2024-01-03', '癸卯', '壬子', '壬申', 2023, 11, 23, false, 7),
('2024-01-04', '癸卯', '壬子', '癸酉', 2023, 11, 24, false, 8),
('2024-01-05', '癸卯', '壬子', '甲戌', 2023, 11, 25, false, 8),
('2024-02-04', '癸卯', '癸丑', '甲午', 2023, 12, 25, false, 10),
('2024-02-05', '癸卯', '癸丑', '乙未', 2023, 12, 26, false, 10),
('2024-06-17', '甲辰', '丙午', '壬戌', 2024, 5, 12, false, -4),
('2024-06-18', '甲辰', '丙午', '癸亥', 2024, 5, 13, false, -4),
('2024-06-19', '甲辰', '丙午', '甲子', 2024, 5, 14, false, -3)
ON CONFLICT (date_utc) DO NOTHING;
