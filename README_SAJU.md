# 🏮 사주(사주/팔자) 계산기

한국 전통 사주와 중국 사주(팔자)를 계산하는 Next.js 웹 애플리케이션입니다.

## 📋 목차

- [기능 소개](#-기능-소개)
- [기술 스택](#-기술-스택)
- [프로젝트 구조](#-프로젝트-구조)
- [설치 및 실행](#-설치-및-실행)
- [Supabase 설정](#-supabase-설정)
- [데이터베이스 스키마](#-데이터베이스-스키마)
- [CSV 데이터 import](#-csv-데이터-import)
- [사용 방법](#-사용-방법)
- [API 사용법](#-api-사용법)
- [개발자 가이드](#-개발자-가이드)
- [문제 해결](#-문제-해결)

## ✨ 기능 소개

- **정확한 간지 계산**: 1900-2100년 만세력 데이터를 기반으로 한 연/월/일/시 기둥 계산
- **절기 기반 월주**: 24절기(입춘, 우수 등)를 고려한 정확한 월주 결정
- **유연한 시간 계산**: 자시 분할 방식 선택 (자정 분할 / 23시 분할)
- **진정한 태양시 지원**: 위치 기반 태양시 보정 (선택사항)
- **웹 API**: REST API로 다른 시스템과 연동 가능
- **반응형 웹 UI**: 모바일 친화적인 사용자 인터페이스

## 🛠️ 기술 스택

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Validation**: Zod
- **Date/Time**: Luxon
- **Styling**: Tailwind CSS (내장)

## 📁 프로젝트 구조

```
saju-supabase/
├── supabase/
│   ├── sql/
│   │   ├── 001_schema.sql      # 데이터베이스 스키마
│   │   └── 002_indexes.sql     # 인덱스 및 최적화
│   └── seed/
│       └── ephemeris_sample.csv # 샘플 데이터
├── lib/
│   ├── saju/
│   │   ├── types.ts            # 타입 정의
│   │   └── compute.ts          # 계산 로직
│   └── supabaseClient.ts       # Supabase 연결
├── app/
│   ├── api/saju/analyze/
│   │   └── route.ts            # 사주 분석 API
│   ├── saju/
│   │   └── page.tsx            # 사주 계산 페이지
│   ├── layout.tsx              # 앱 레이아웃
│   └── page.tsx                # 메인 페이지
├── package.json
├── next.config.js
├── tsconfig.json
└── README_SAJU.md
```

## 🚀 설치 및 실행

### 1. 필수 프로그램 설치

- **Node.js 18 이상**: [nodejs.org](https://nodejs.org/)에서 다운로드
- **Git**: [git-scm.com](https://git-scm.com/)에서 다운로드

### 2. 프로젝트 다운로드

```bash
# 이 저장소를 클론하거나 파일들을 다운로드하세요
git clone <repository-url>
cd saju-supabase
```

### 3. 의존성 설치

```bash
npm install
```

### 4. 환경변수 설정

`.env.local` 파일을 생성하고 다음 내용을 입력하세요:

```bash
# Supabase 프로젝트 URL (대시보드 > Settings > API에서 확인)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url

# Supabase 익명 키 (대시보드 > Settings > API에서 확인)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# 서비스 롤 키 (관리자용, 선택사항)
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 5. 개발 서버 실행

```bash
npm run dev
```

웹 브라우저에서 `http://localhost:3000`으로 접속하세요.

## 🗄️ Supabase 설정

### 1. Supabase 계정 생성

1. [supabase.com](https://supabase.com/)에 접속
2. 무료 계정 생성
3. 새 프로젝트 생성

### 2. 데이터베이스 스키마 적용

Supabase 대시보드에서:

1. **SQL Editor**로 이동
2. `supabase/sql/001_schema.sql`의 내용을 복사해서 실행
3. `supabase/sql/002_indexes.sql`의 내용을 복사해서 실행

### 3. 샘플 데이터 입력

Table Editor에서 직접 입력하거나 SQL Editor에서 실행:

```sql
-- 샘플 데이터 입력 (supabase/sql/001_schema.sql에 이미 포함됨)
-- 필요한 경우 추가 데이터를 입력하세요
```

## 📊 데이터베이스 스키마

### 주요 테이블들

#### `ephemeris_jieqi` - 24절기 정보

```sql
CREATE TABLE ephemeris_jieqi (
  id BIGSERIAL PRIMARY KEY,
  greg_date DATE NOT NULL,
  term_code SMALLINT NOT NULL,
  term_name_zh TEXT NOT NULL,
  term_name_ko TEXT NOT NULL,
  occurs_at_utc TIMESTAMPTZ NOT NULL,
  source TEXT
);
```

#### `ephemeris_calendar` - 만세력 정보

```sql
CREATE TABLE ephemeris_calendar (
  id BIGSERIAL PRIMARY KEY,
  date_utc DATE NOT NULL UNIQUE,
  gz_year TEXT NOT NULL,    -- 연간 간지 (甲子..癸亥)
  gz_month TEXT NOT NULL,   -- 월간 간지 (甲子..癸亥)
  gz_day TEXT NOT NULL,     -- 일간 간지 (甲子..癸亥)
  -- ... 다른 필드들
);
```

#### `ephemeris_hour_map` - 시간대별 간지 매핑

```sql
CREATE TABLE ephemeris_hour_map (
  id BIGSERIAL PRIMARY KEY,
  day_gz TEXT NOT NULL,
  hour_branch TEXT NOT NULL,
  hour_gz TEXT NOT NULL
);
```

## 📥 CSV 데이터 Import

### 기존 만세력 데이터가 있는 경우

1. **데이터 형식 확인**: CSV 파일이 다음 컬럼을 가지고 있는지 확인

   ```csv
   date_utc,gz_year,gz_month,gz_day,lunar_year,lunar_month,lunar_day,is_leap_month,eot_minutes
   ```

2. **Supabase Table Editor 사용**:

   - Supabase 대시보드 > Table Editor > ephemeris_calendar
   - "Import CSV" 버튼 클릭
   - CSV 파일 선택 및 업로드

3. **psql 사용** (고급):
   ```bash
   psql -h your-db-host -U postgres -d postgres -c "\COPY ephemeris_calendar FROM 'your-data.csv' WITH CSV HEADER"
   ```

### 절기 데이터 Import

24절기 데이터도 같은 방식으로 `ephemeris_jieqi` 테이블에 import하세요.

## 🎯 사용 방법

### 웹 인터페이스 사용

1. `http://localhost:3000` 접속
2. "지금 바로 사주 계산하기" 클릭
3. 생년월일과 태어난 시간 입력
4. 시간대 선택 (기본: Asia/Seoul)
5. 위치 정보 입력 (선택사항, 진정한 태양시용)
6. 옵션 설정:
   - **진정한 태양시 사용**: 천문학적 정확도를 위해 위치 기반 보정
   - **자시 분할 방식**: 시간 계산 방식 선택
7. "사주 계산하기" 버튼 클릭
8. 결과 확인 및 복사

### 예시 입력

- **생년월일**: 1974-06-18
- **태어난 시간**: 01:40
- **시간대**: Asia/Seoul
- **위치**: 서울 (37.5665, 126.9780)

## 🔌 API 사용법

### 엔드포인트

```
POST /api/saju/analyze
```

### 요청 형식

```json
{
  "birthDateTime": "1974-06-18T01:40:00",
  "timezone": "Asia/Seoul",
  "location": {
    "lat": 37.5665,
    "lon": 126.978
  },
  "options": {
    "useTrueSolarTime": false,
    "zishiSplit": "midnight",
    "tradition": "kr_saju"
  }
}
```

### 응답 형식

```json
{
  "meta": {
    "engineVersion": "v1.0",
    "ruleVersion": "kr-cn-core@v1",
    "kbVersion": "kb@v1",
    "usedTrueSolarOffsetMinutes": 0,
    "zishiSplit": "midnight"
  },
  "pillars": {
    "year": { "gz": "甲辰", "stem": "甲", "branch": "辰" },
    "month": { "gz": "丙午", "stem": "丙", "branch": "午" },
    "day": { "gz": "壬戌", "stem": "壬", "branch": "戌" },
    "hour": { "gz": "甲子", "stem": "甲", "branch": "子" }
  },
  "options": { ... },
  "citations": ["ephemeris_calendar", "ephemeris_jieqi", "ephemeris_hour_map"]
}
```

### curl 예시

```bash
curl -X POST http://localhost:3000/api/saju/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "birthDateTime": "1974-06-18T01:40:00",
    "timezone": "Asia/Seoul",
    "options": {
      "zishiSplit": "midnight"
    }
  }'
```

### JavaScript 예시

```javascript
const response = await fetch("/api/saju/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    birthDateTime: "1974-06-18T01:40:00",
    timezone: "Asia/Seoul",
  }),
});

const result = await response.json();
console.log(result.pillars);
```

## 💻 개발자 가이드

### 코드 구조 이해

- **`lib/saju/types.ts`**: 모든 타입 정의와 Zod 스키마
- **`lib/saju/compute.ts`**: 핵심 계산 로직
- **`app/api/saju/analyze/route.ts`**: API 엔드포인트
- **`app/saju/page.tsx`**: 웹 UI

### 새로운 기능 추가

1. `types.ts`에 새 타입 추가
2. `compute.ts`에 계산 로직 구현
3. API에서 새 로직 호출
4. 필요시 웹 UI 업데이트

### 테스트 실행

```bash
# 아직 테스트가 구현되지 않았습니다
npm run test
```

### 프로덕션 배포

```bash
# 빌드
npm run build

# 시작
npm start
```

## 🔧 문제 해결

### "Supabase 환경변수가 설정되지 않았습니다"

`.env.local` 파일에 올바른 Supabase URL과 키를 입력했는지 확인하세요.

### "만세력 데이터가 없습니다"

`ephemeris_calendar` 테이블에 해당 날짜의 데이터가 있는지 확인하세요.

### "절기 데이터가 없습니다"

`ephemeris_jieqi` 테이블에 절기 데이터가 제대로 입력되었는지 확인하세요.

### 시간 계산이 이상해요

- 시간대 설정을 확인하세요
- 자시 분할 방식을 확인하세요 (midnight vs 2300)
- 진정한 태양시 옵션이 의도한 대로 작동하는지 확인하세요

### API가 작동하지 않아요

브라우저 콘솔과 서버 로그를 확인하세요:

```bash
# 서버 로그 확인
npm run dev
```

## 📝 라이선스

이 프로젝트는 MIT 라이선스 하에 제공됩니다.

## ⚠️ 법적 고지

이 서비스는 참고용으로만 제공됩니다. 전문적인 사주 풀이나 운세는 반드시 전문가에게 문의하세요. 계산 결과의 정확성을 보장하지 않으며, 어떠한 책임도 지지 않습니다.

## 🤝 기여하기

버그 리포트나 기능 제안은 이슈로 등록해 주세요. 풀 리퀘스트도 환영합니다!

---

**문의**: 문제가 있거나 도움이 필요하시면 언제든지 물어보세요! 🎯
