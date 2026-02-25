# ☁️ WeatherFlow — 지역 기반 날씨 정보 웹서비스 요구사항 명세서

## 1. 프로젝트 개요

https://weatherapp-two-opal.vercel.app/

### 1.1 서비스 정의

WeatherFlow는 사용자가 선택한 지역의 날씨 정보를 직관적이고 아름다운 인터페이스로 제공하는 웹 애플리케이션이다. "한눈에 파악되는 날씨"를 핵심 가치로, 불필요한 정보를 최소화하고 현재 상태를 감각적으로 전달하는 데 집중한다.

### 1.2 대상 사용자

일상에서 날씨를 빠르게 확인하고 싶은 일반 사용자를 대상으로 하며, 모바일 환경에서의 접근이 전체 트래픽의 70% 이상을 차지할 것으로 예상한다. 따라서 모바일 퍼스트 설계를 기본 원칙으로 삼는다.

### 1.3 핵심 목표

첫째, 지역 선택에서 날씨 확인까지 **2번의 인터랙션** 이내로 도달할 수 있어야 한다. 둘째, 날씨 상태가 시각적으로 즉시 인지되어야 하며 텍스트를 읽기 전에 분위기로 파악 가능해야 한다. 셋째, 최초 로딩(LCP)을 **2초 이내**로 유지한다.

---

## 2. 기술 스택

### 2.1 핵심 기술

| 영역 | 기술 | 버전 | 선택 근거 |
|------|------|------|-----------|
| 프레임워크 | Next.js (App Router) | 15.x | SSR/ISR로 SEO 확보, Server Components로 API 키 보호 |
| 언어 | TypeScript | 5.x | 타입 안전성, API 응답 타입 정의 |
| 스타일링 | Tailwind CSS | 3.x | 유틸리티 퍼스트, 빠른 반응형 구현 |
| UI 컴포넌트 | shadcn/ui | latest | 커스터마이징 자유도, 접근성 내장 |
| 배포 | Vercel | — | Next.js 최적화 호스팅, 엣지 함수 지원 |

### 2.2 주요 라이브러리

| 라이브러리 | 용도 |
|-----------|------|
| `cmdk` (shadcn Command) | 지역 검색 커맨드 팔레트 |
| `lucide-react` | 날씨 아이콘 시스템 |
| `date-fns` | 날짜/시간 포맷팅 (한국어 로케일) |
| `framer-motion` | 날씨 전환 애니메이션, 페이지 트랜지션 |
| `recharts` | 시간별 기온 그래프 (선택 기능) |

### 2.3 외부 API

| API | 용도 | 엔드포인트 |
|-----|------|-----------|
| OpenWeatherMap — Current Weather | 현재 날씨 데이터 | `/data/2.5/weather` |
| OpenWeatherMap — 5 Day Forecast | 시간별/일별 예보 | `/data/2.5/forecast` |
| OpenWeatherMap — Geocoding | 지역명 → 좌표 변환 | `/geo/1.0/direct` |
| OpenWeatherMap — Reverse Geocoding | 좌표 → 지역명 변환 | `/geo/1.0/reverse` |

API 키는 서버 사이드(Route Handler 또는 Server Component)에서만 사용하며, 클라이언트에 절대 노출하지 않는다. 무료 티어 제한(분당 60회)을 고려하여 ISR 캐싱(재검증 주기 10분)을 적용한다.

---

## 3. 기능 요구사항

### 3.1 지역 선택 시스템

#### 3.1.1 검색 기반 지역 선택

화면 상단에 검색 입력 필드를 배치하며, 사용자가 도시명을 입력하면 실시간으로 매칭되는 지역 목록을 드롭다운으로 표시한다. 검색은 한국어와 영어를 모두 지원하며("서울" 또는 "Seoul" 모두 동작), 입력 시작 후 300ms의 디바운스를 적용하여 과도한 API 호출을 방지한다. 검색 결과에는 도시명, 국가, 행정구역을 함께 표시하여 동명 도시를 구분한다.

UI는 shadcn/ui의 **Command(cmdk)** 컴포넌트를 활용하며, 키보드 단축키 `Ctrl+K` 또는 `/`로 검색창을 즉시 열 수 있도록 한다.

#### 3.1.2 현재 위치 자동 감지

검색 입력 필드 옆에 위치 아이콘 버튼을 배치한다. 클릭 시 브라우저 Geolocation API를 통해 사용자의 현재 좌표를 획득하고, Reverse Geocoding으로 지역명을 변환하여 날씨를 표시한다. 위치 권한 거부 시에는 토스트 메시지로 안내하고, 기본 지역(서울)의 날씨를 표시한다.

#### 3.1.3 즐겨찾기 지역

사용자가 자주 확인하는 지역을 최대 5개까지 즐겨찾기로 저장할 수 있다. 저장은 `localStorage`를 사용하며, 검색 결과의 각 항목에 별표(★) 토글 버튼을 제공한다. 즐겨찾기 지역은 검색창을 열었을 때 기본 추천 목록으로 표시된다.

#### 3.1.4 최근 검색 기록

최근 검색한 지역 3개를 `localStorage`에 저장하여, 검색창을 열었을 때 "최근 검색" 섹션으로 표시한다. 중복 검색 시 가장 최근 위치로 갱신하고, 개별 항목 삭제 및 전체 삭제가 가능하다.

---

### 3.2 날씨 정보 표시

#### 3.2.1 현재 날씨 (메인 섹션)

화면 중앙에 가장 큰 비중으로 표시되는 핵심 정보이다. 다음 데이터를 포함한다.

**주요 정보** — 현재 기온(°C, 정수 반올림), 날씨 상태 아이콘(맑음/구름/비/눈 등), 날씨 상태 텍스트(한국어, 예: "맑음", "흐리고 비"), 체감 온도, 최고/최저 기온(당일)

**보조 정보** — 습도(%), 풍속(m/s) 및 풍향, 기압(hPa), 가시거리(km), 자외선 지수(UV Index), 일출/일몰 시각

보조 정보는 2×3 또는 3×2 그리드 카드로 배치하며, 각 카드에 아이콘 + 수치 + 레이블을 간결하게 표시한다.

#### 3.2.2 시간별 예보

현재 시각 이후 24시간의 예보를 **가로 스크롤 카드 리스트**로 표시한다. 각 카드에는 시각(예: "오후 3시"), 날씨 아이콘, 기온, 강수 확률(있을 경우)을 포함한다. 3시간 간격의 API 데이터를 그대로 사용하며, 스크롤 스냅을 적용하여 카드 단위로 정렬되게 한다.

#### 3.2.3 주간 예보 (5일)

향후 5일간의 날씨를 **세로 리스트**로 표시한다. 각 행에는 요일(예: "월요일"), 날씨 아이콘, 최고/최저 기온, 강수 확률을 포함한다. 최고/최저 기온은 막대 그래프 형태의 온도 범위 바(temperature range bar)로 시각화하며, 전체 5일간의 온도 범위를 기준으로 각 날의 범위를 상대적으로 표시한다.

#### 3.2.4 날씨 상태 코드 매핑

OpenWeatherMap의 날씨 코드(Weather Condition Codes)를 한국어 텍스트와 Lucide 아이콘으로 매핑하는 테이블을 정의한다.

| 코드 범위 | 상태 | 한국어 | 아이콘 | 배경 테마 |
|-----------|------|--------|--------|-----------|
| 200–232 | Thunderstorm | 뇌우 | `CloudLightning` | 어두운 남보라 |
| 300–321 | Drizzle | 이슬비 | `CloudDrizzle` | 흐린 회청 |
| 500–531 | Rain | 비 | `CloudRain` | 진한 청회 |
| 600–622 | Snow | 눈 | `Snowflake` | 밝은 은청 |
| 701–781 | Atmosphere | 안개/연무 | `CloudFog` | 흐린 회색 |
| 800 | Clear | 맑음 | `Sun` | 따뜻한 청/주황 (시간대별) |
| 801–804 | Clouds | 구름 | `Cloud` / `CloudSun` | 부드러운 회청 |

---

### 3.3 동적 배경 시스템

날씨 상태와 현재 시간대에 따라 **전체 페이지 배경 그래디언트가 동적으로 변화**한다. 이것은 이 서비스의 핵심 시각적 차별점이다.

#### 3.3.1 시간대별 기본 그래디언트

| 시간대 | 시간 범위 | 그래디언트 방향 및 색상 |
|--------|----------|----------------------|
| 새벽 | 04:00–06:59 | 위→아래, 짙은 남색 → 연보라 → 분홍 |
| 아침 | 07:00–09:59 | 위→아래, 연보라 → 하늘색 → 연노랑 |
| 낮 | 10:00–16:59 | 위→아래, 맑은 하늘색 → 밝은 파랑 |
| 저녁 | 17:00–19:59 | 위→아래, 주황 → 진분홍 → 남보라 |
| 밤 | 20:00–03:59 | 위→아래, 짙은 남색 → 거의 검정 |

#### 3.3.2 날씨 상태 오버레이

비가 오면 전체 배경의 채도를 낮추고 블루 계열 오버레이를 씌운다. 눈이 오면 밝은 은백색 오버레이를 적용한다. 뇌우에는 어두운 보라색 오버레이와 함께 미세한 펄스 애니메이션을 추가한다. 흐림은 채도만 약간 낮춘다.

#### 3.3.3 전환 애니메이션

지역을 변경하거나 날씨 데이터가 갱신될 때, 배경 그래디언트는 **800ms ease-in-out** 트랜지션으로 부드럽게 전환된다. CSS `transition` 속성을 사용하여 GPU 가속을 활용한다.

---

### 3.4 부가 기능

#### 3.4.1 다크 모드 / 라이트 모드

시스템 설정을 기본으로 따르되, 수동 토글 버튼을 제공한다. 날씨 배경은 모드와 무관하게 동적으로 유지하되, 카드와 텍스트의 대비를 모드에 맞게 조정한다. 다크 모드에서 카드는 `bg-white/10 backdrop-blur-md`, 라이트 모드에서는 `bg-white/70 backdrop-blur-md` 형태의 글래스모피즘을 적용한다.

#### 3.4.2 온도 단위 전환

°C(섭씨)와 °F(화씨) 간 전환이 가능한 토글을 제공한다. 선택한 단위는 `localStorage`에 저장하여 재방문 시 유지된다. 기본값은 °C이다.

#### 3.4.3 데이터 자동 갱신

화면에 표시된 날씨 데이터는 **10분마다 자동 갱신**된다. 갱신 중에는 메인 온도 영역에 미세한 페이드 애니메이션을 적용하며, 마지막 업데이트 시각을 "5분 전 업데이트" 형식으로 하단에 표시한다.

#### 3.4.4 공유 기능

현재 보고 있는 지역의 날씨 페이지 URL을 복사하는 버튼을 제공한다. URL 구조는 `weatherflow.com/?city=Seoul`과 같이 쿼리 파라미터로 지역을 포함하여, 링크 공유 시 해당 지역의 날씨가 바로 표시되도록 한다.

#### 3.4.5 PWA 지원 (선택)

`next-pwa`를 활용하여 홈 화면 추가, 오프라인 기본 페이지 표시를 지원한다. 서비스 워커는 정적 자산만 캐싱하고, 날씨 데이터는 항상 네트워크 우선 전략을 따른다.

---

## 4. 화면 설계

### 4.1 페이지 구조

이 서비스는 **단일 페이지 애플리케이션(SPA 패턴)**으로 구성하되, Next.js의 라우팅을 활용하여 다음 URL 구조를 갖는다.

| 경로 | 용도 |
|------|------|
| `/` | 메인 페이지 — 기본 지역(서울) 또는 마지막 선택 지역의 날씨 |
| `/?city={도시명}` | 특정 도시 날씨 (공유 링크용) |

모든 콘텐츠가 하나의 페이지에서 스크롤로 표시되므로 별도의 라우트 분리는 하지 않는다.

### 4.2 레이아웃 구성 (모바일 기준, 위→아래)

**헤더 영역** — 좌측에 서비스 로고/이름("WeatherFlow"), 우측에 다크모드 토글과 온도 단위 토글을 배치한다. 스크롤 시 배경이 blur 처리되며 고정(sticky)된다.

**검색 영역** — 헤더 바로 아래에 검색 바를 배치한다. 현재 선택된 도시명이 표시되고, 클릭하면 커맨드 팔레트가 오버레이로 열린다.

**메인 날씨 영역** — 화면의 가장 큰 영역을 차지한다. 현재 기온(큰 폰트, 64–80px), 날씨 아이콘(애니메이션 포함), 상태 텍스트, 체감온도 및 최고/최저를 세로 중앙 정렬로 배치한다.

**시간별 예보 섹션** — "시간별 예보" 레이블 아래 가로 스크롤 카드 리스트. 각 카드 너비는 80px, 카드 간 간격 12px.

**주간 예보 섹션** — "5일 예보" 레이블 아래 세로 리스트. 각 행은 요일 + 아이콘 + 온도 범위 바 + 강수 확률.

**상세 정보 섹션** — "상세 정보" 레이블 아래 2열 그리드. 습도, 풍속, 기압, 가시거리, UV 지수, 일출/일몰.

**푸터** — 데이터 출처("OpenWeatherMap 제공"), 마지막 업데이트 시각, 공유 버튼.

### 4.3 데스크톱 레이아웃 (1024px 이상)

최대 너비 `max-w-2xl`(672px)로 중앙 정렬하여, 날씨 앱 특유의 세로로 긴 모바일 감성을 데스크톱에서도 유지한다. 배경 그래디언트는 전체 뷰포트를 채우되, 콘텐츠는 중앙 컬럼에 집중된다. 상세 정보 그리드만 3열로 확장한다.

---

## 5. UI/UX 디자인 가이드

### 5.1 디자인 철학

**"공기처럼 자연스러운 인터페이스"** — UI 요소가 의식되지 않을 정도로 자연스러워야 하며, 사용자는 날씨 정보 자체에만 집중할 수 있어야 한다. 과도한 장식, 복잡한 인터랙션, 정보 과밀을 철저히 배제한다.

### 5.2 타이포그래피

| 용도 | 서체 | 크기 | 굵기 |
|------|------|------|------|
| 현재 기온 | Geist Mono (숫자 전용) | 64–80px (모바일) / 96px (데스크톱) | 300 (Light) |
| 날씨 상태 텍스트 | Pretendard | 20–24px | 500 (Medium) |
| 섹션 제목 | Pretendard | 14px | 600 (Semibold), uppercase tracking-wider |
| 카드 내 수치 | Geist Mono | 16–18px | 400 (Regular) |
| 카드 내 레이블 | Pretendard | 12–13px | 400 (Regular), text-muted-foreground |
| 일반 텍스트 | Pretendard | 14–16px | 400 (Regular) |

기온 숫자에 모노스페이스 서체를 사용하는 이유는 숫자가 바뀔 때 레이아웃 쉬프트를 방지하고, 데이터의 정밀한 느낌을 부여하기 위함이다.

### 5.3 색상 시스템

#### CSS 변수 정의

```css
:root {
  /* 배경 — 날씨 상태에 따라 JS로 동적 변경 */
  --weather-bg-from: #87CEEB;
  --weather-bg-to: #4A90D9;

  /* 글래스 카드 */
  --glass-bg: rgba(255, 255, 255, 0.15);
  --glass-border: rgba(255, 255, 255, 0.2);
  --glass-shadow: rgba(0, 0, 0, 0.1);

  /* 텍스트 — 배경 위 가독성 */
  --text-primary: rgba(255, 255, 255, 0.95);
  --text-secondary: rgba(255, 255, 255, 0.7);
  --text-muted: rgba(255, 255, 255, 0.5);

  /* 액센트 */
  --accent-warm: #FF9F43;   /* 높은 기온, 일출 */
  --accent-cool: #54A0FF;   /* 낮은 기온, 비 */
  --accent-danger: #EE5A24; /* 폭염, UV 높음 */
}

.dark {
  --glass-bg: rgba(0, 0, 0, 0.25);
  --glass-border: rgba(255, 255, 255, 0.1);
}
```

배경이 항상 컬러풀한 그래디언트이므로, 텍스트는 기본적으로 **흰색 계열**을 사용하고 카드는 반투명 글래스모피즘으로 처리하여 배경 색상에 관계없이 가독성을 확보한다.

### 5.4 글래스모피즘 카드 스타일

모든 정보 카드에 적용할 공통 스타일이다.

```css
.glass-card {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 4px 24px var(--glass-shadow);
}
```

Tailwind 클래스로는 `bg-white/15 border border-white/20 rounded-2xl backdrop-blur-xl shadow-lg`로 표현한다.

### 5.5 아이콘 시스템

Lucide React를 기본 아이콘 세트로 사용하되, 메인 날씨 아이콘(현재 날씨 영역)은 크기 64–80px로 크게 표시하며, Framer Motion으로 상태별 미세 애니메이션을 적용한다. 맑음일 때 태양 아이콘이 천천히 회전(20초 주기), 비일 때 구름 아이콘이 미세하게 상하 부유(float), 눈일 때 눈송이 아이콘이 살짝 흔들리는 정도의 절제된 모션이다.

### 5.6 모션 디자인

| 요소 | 애니메이션 | 지속 시간 | 이징 |
|------|-----------|-----------|------|
| 배경 그래디언트 전환 | 색상 트랜지션 | 800ms | ease-in-out |
| 카드 등장 | 아래→위 페이드인 (stagger 50ms) | 400ms | ease-out |
| 기온 숫자 변경 | 카운트업/다운 + 페이드 | 300ms | ease-out |
| 검색 팔레트 열기 | 위에서 슬라이드 + 페이드 | 200ms | ease-out |
| 섹션 스크롤 진입 | 아래→위 페이드인 | 400ms | ease-out |

`prefers-reduced-motion: reduce` 미디어 쿼리를 존중하여, 접근성 설정에서 모션을 줄인 사용자에게는 모든 애니메이션을 비활성화한다.

### 5.7 로딩 상태 설계

**최초 로딩** — 배경은 기본 그래디언트(낮 시간대 하늘색)를 즉시 표시하고, 콘텐츠 영역에 스켈레톤 UI를 표시한다. 기온 자리에 큰 둥근 스켈레톤, 카드 자리에 직사각형 스켈레톤을 배치하며, shimmer 애니메이션을 적용한다.

**지역 전환 로딩** — 기존 데이터를 유지한 상태에서 전체 콘텐츠 영역에 미세한 투명도 변화(opacity 0.5)를 적용하고, 새 데이터 로딩 완료 시 다시 1.0으로 복원한다.

**에러 상태** — API 호출 실패 시 "날씨 정보를 불러올 수 없습니다" 메시지와 재시도 버튼을 중앙에 표시한다. 배경은 중립적인 회색 그래디언트로 전환한다.

---

## 6. API 연동 명세

### 6.1 아키텍처

```
브라우저 → Next.js Route Handler (/api/weather) → OpenWeatherMap API
                                                      ↓
                                                  JSON 응답
                                                      ↓
브라우저 ← Next.js Route Handler (가공된 데이터) ←──────┘
```

클라이언트는 Next.js Route Handler만 호출하며, OpenWeatherMap API 키는 서버 측에서만 사용한다.

### 6.2 Route Handler 정의

#### `GET /api/weather?lat={위도}&lon={경도}`

현재 날씨 + 시간별/일별 예보를 하나의 응답으로 통합하여 반환한다. 내부적으로 OpenWeatherMap의 Current Weather API와 5 Day Forecast API를 병렬 호출(`Promise.all`)한다.

**응답 형태 (TypeScript 인터페이스):**

```typescript
interface WeatherResponse {
  location: {
    name: string;        // "서울"
    country: string;     // "KR"
    lat: number;
    lon: number;
  };
  current: {
    temp: number;        // 현재 기온 (°C)
    feelsLike: number;   // 체감 온도
    tempMin: number;     // 당일 최저
    tempMax: number;     // 당일 최고
    humidity: number;    // 습도 (%)
    pressure: number;    // 기압 (hPa)
    windSpeed: number;   // 풍속 (m/s)
    windDeg: number;     // 풍향 (°)
    visibility: number;  // 가시거리 (m)
    uvi: number;         // UV 지수
    sunrise: number;     // Unix timestamp
    sunset: number;      // Unix timestamp
    weather: {
      code: number;      // 날씨 코드 (800, 501 등)
      main: string;      // "Clear", "Rain" 등
      description: string; // 한국어 설명
      icon: string;      // 매핑된 아이콘 키
    };
  };
  hourly: Array<{
    dt: number;          // Unix timestamp
    temp: number;
    pop: number;         // 강수 확률 (0~1)
    weather: { code: number; icon: string; };
  }>;
  daily: Array<{
    dt: number;
    tempMin: number;
    tempMax: number;
    pop: number;
    weather: { code: number; icon: string; description: string; };
  }>;
  updatedAt: string;     // ISO 8601
}
```

#### `GET /api/geocode?q={검색어}`

지역명 검색 결과를 반환한다. 최대 5개 결과.

```typescript
interface GeocodingResponse {
  results: Array<{
    name: string;        // "Seoul"
    localName: string;   // "서울" (현지어)
    country: string;     // "KR"
    state?: string;      // 행정구역
    lat: number;
    lon: number;
  }>;
}
```

### 6.3 캐싱 전략

| 엔드포인트 | 캐싱 방식 | TTL |
|-----------|----------|-----|
| `/api/weather` | ISR (Next.js `revalidate`) | 600초 (10분) |
| `/api/geocode` | Route Handler 내 인메모리 캐시 | 3600초 (1시간) |

API 응답 헤더에 `Cache-Control: public, s-maxage=600, stale-while-revalidate=60`을 설정하여 CDN 캐싱도 활용한다.

### 6.4 에러 처리

| 상황 | HTTP 상태 | 클라이언트 동작 |
|------|----------|----------------|
| API 키 미설정 | 500 | "서비스 설정 오류" 메시지 |
| API 호출 한도 초과 | 429 | 캐시된 이전 데이터 표시 + "잠시 후 다시 시도" 토스트 |
| 잘못된 좌표 | 400 | "유효하지 않은 위치입니다" 메시지 |
| 네트워크 오류 | 503 | 재시도 버튼 + 오프라인 안내 |
| 도시 검색 결과 없음 | 200 (빈 배열) | "검색 결과가 없습니다" 메시지 |

---

## 7. 비기능 요구사항

### 7.1 성능

LCP(최대 콘텐츠 페인트)를 2.5초 이내로 유지하며, CLS(누적 레이아웃 이동)를 0.1 미만으로 관리한다. 초기 JS 번들은 gzip 기준 150KB 이하를 목표로 하며, 차트(recharts) 등 무거운 라이브러리는 동적 임포트로 분리한다. 이미지 사용을 최소화하고, 아이콘은 SVG(Lucide) 기반으로 통일한다.

### 7.2 접근성

WCAG 2.1 AA 기준을 충족한다. 모든 인터랙티브 요소에 키보드 접근이 가능해야 하고, 스크린 리더가 날씨 정보를 정확히 읽을 수 있도록 적절한 `aria-label`을 부여한다. 특히 날씨 아이콘에는 `aria-label="맑음"`과 같이 상태를 텍스트로 제공한다.

### 7.3 SEO 및 메타 데이터

지역별 날씨 페이지에 동적 메타 태그를 적용한다.

```html
<title>서울 날씨 — WeatherFlow</title>
<meta name="description" content="서울의 현재 날씨: 맑음 24°C, 습도 45%. 시간별·주간 예보를 확인하세요." />
<meta property="og:title" content="서울 날씨 — WeatherFlow" />
<meta property="og:description" content="현재 24°C, 맑음" />
```

### 7.4 브라우저 호환성

Chrome, Safari, Firefox, Edge의 최신 2개 버전을 지원하며, `backdrop-filter`를 지원하지 않는 브라우저에는 반투명이 아닌 불투명 배경 폴백을 제공한다.

---

## 8. 프로젝트 폴더 구조

```
weatherflow/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # 루트 레이아웃 (폰트, 메타, 테마)
│   │   ├── page.tsx                # 메인 페이지
│   │   ├── globals.css             # Tailwind 기본 + 커스텀 CSS 변수
│   │   └── api/
│   │       ├── weather/route.ts    # 날씨 데이터 Route Handler
│   │       └── geocode/route.ts    # 지역 검색 Route Handler
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx          # 헤더 (로고, 설정 토글)
│   │   │   └── Footer.tsx          # 푸터 (출처, 업데이트 시각)
│   │   ├── weather/
│   │   │   ├── CurrentWeather.tsx  # 메인 현재 날씨 표시
│   │   │   ├── HourlyForecast.tsx  # 시간별 예보 가로 스크롤
│   │   │   ├── DailyForecast.tsx   # 주간 예보 리스트
│   │   │   ├── WeatherDetail.tsx   # 상세 정보 그리드 (습도, 풍속 등)
│   │   │   ├── WeatherIcon.tsx     # 날씨 코드 → 아이콘 매핑 + 애니메이션
│   │   │   └── TemperatureBar.tsx  # 온도 범위 바 시각화
│   │   ├── search/
│   │   │   ├── SearchCommand.tsx   # cmdk 기반 검색 팔레트
│   │   │   └── LocationButton.tsx  # 현재 위치 감지 버튼
│   │   ├── background/
│   │   │   └── DynamicBackground.tsx # 동적 배경 그래디언트
│   │   └── ui/                     # shadcn/ui 컴포넌트 (자동 생성)
│   ├── hooks/
│   │   ├── useWeather.ts           # 날씨 데이터 패칭 + 캐싱
│   │   ├── useGeolocation.ts       # 브라우저 위치 감지
│   │   ├── useLocalStorage.ts      # localStorage 추상화
│   │   └── useFavorites.ts         # 즐겨찾기 관리
│   ├── lib/
│   │   ├── weather.ts              # API 호출 함수, 데이터 가공
│   │   ├── geocoding.ts            # Geocoding API 호출
│   │   ├── weatherMapping.ts       # 날씨 코드 → 한국어/아이콘/배경 매핑
│   │   └── utils.ts                # 공통 유틸리티 (온도 변환 등)
│   └── types/
│       └── weather.ts              # TypeScript 인터페이스 정의
├── public/
│   ├── favicon.ico
│   └── og-image.png                # OG 이미지
├── .env.local                      # API 키 (gitignore)
├── .env.example                    # API 키 템플릿
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

---

## 9. 환경 변수

```env
# .env.example
OPENWEATHERMAP_API_KEY=your_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

`OPENWEATHERMAP_API_KEY`는 서버 측 전용이므로 `NEXT_PUBLIC_` 접두사를 사용하지 않는다. OpenWeatherMap 무료 계정 가입 후 [API 키 발급 페이지](https://home.openweathermap.org/api_keys)에서 발급받는다.

---

## 10. 구현 우선순위

각 단계가 완료될 때마다 동작하는 상태를 유지하여, 어느 단계에서든 배포 가능하도록 한다.

**Phase 1 — 뼈대와 핵심 기능 (MVP)**

프로젝트 초기 세팅(Next.js, Tailwind, shadcn/ui), Route Handler 구현(날씨 + 지역 검색), 메인 페이지에 현재 날씨 표시, 지역 검색(cmdk) 연동, 동적 배경 그래디언트 기본 구현까지 완료한다. 이 단계에서 "도시를 검색하고 날씨를 확인하는" 핵심 플로우가 완성된다.

**Phase 2 — 예보와 상세 정보**

시간별 예보 가로 스크롤, 주간 예보 리스트 + 온도 범위 바, 상세 정보 그리드(습도, 풍속 등), 로딩 스켈레톤 UI, 에러 상태 처리를 추가한다.

**Phase 3 — 사용자 편의 기능**

현재 위치 자동 감지, 즐겨찾기 지역, 최근 검색 기록, 온도 단위 전환(°C/°F), 다크 모드 토글을 구현한다.

**Phase 4 — 완성도와 배포**

SEO 메타 태그 동적 생성, URL 기반 공유 기능, 날씨 아이콘 애니메이션, 카드 등장 애니메이션(stagger), `prefers-reduced-motion` 대응, Vercel 배포 및 도메인 연결을 완료한다.

**Phase 5 — 선택적 확장**

PWA 지원, 기온 그래프(recharts), 날씨 알림(Push Notification), 다국어 지원(i18n)을 필요에 따라 추가한다.

---

## 11. 상세 구현 단계

각 단계가 완료될 때마다 동작하는 상태를 유지하며, 단계별로 실행 확인 후 다음 단계로 진행한다.

---

### Phase 1 — 뼈대와 핵심 기능 (MVP)

#### 1단계: 프로젝트 초기 세팅

- [ ] shadcn/ui 설치 및 초기화 (`npx shadcn@latest init`)
- [ ] 추가 패키지 설치: `framer-motion`, `date-fns`, `lucide-react`, `next-themes`
- [ ] Pretendard 폰트 설정 (`layout.tsx`)
- [ ] `globals.css` — CSS 변수 정의 (글래스모피즘, 날씨 배경, 텍스트 색상, 액센트)
- [ ] `.env.local` / `.env.example` 생성 (`OPENWEATHERMAP_API_KEY`, `NEXT_PUBLIC_APP_URL`)
- [ ] `src/types/weather.ts` — TypeScript 인터페이스 정의 (`WeatherResponse`, `GeocodingResponse` 등)
- [ ] `src/lib/weatherMapping.ts` — 날씨 코드 → 한국어/아이콘/배경 테마 매핑 테이블
- [ ] `src/lib/utils.ts` — 공통 유틸리티 (온도 변환 °C↔°F, 풍향 변환, 시각 포맷 등)

#### 2단계: API Route Handler 구현

- [ ] `src/app/api/weather/route.ts` — 현재 날씨 + 5일 예보 통합 응답 (Promise.all 병렬 호출, ISR revalidate 600초)
- [ ] `src/app/api/geocode/route.ts` — 지역명 검색 (최대 5개 결과, 인메모리 캐시 1시간)
- [ ] API 에러 처리 (400/429/500/503 상황별 응답)
- [ ] `Cache-Control` 헤더 설정

#### 3단계: 동적 배경 + 레이아웃

- [ ] `src/components/background/DynamicBackground.tsx` — 시간대/날씨 상태별 그래디언트, 800ms ease-in-out 전환
- [ ] `src/components/layout/Header.tsx` — 로고("WeatherFlow"), 다크모드 토글, 온도 단위 토글, sticky + scroll blur
- [ ] `src/components/layout/Footer.tsx` — 데이터 출처, 마지막 업데이트 시각, 공유 버튼
- [ ] `src/app/layout.tsx` — Pretendard 폰트, ThemeProvider, 메타 기본값 설정

#### 4단계: 지역 검색

- [ ] `src/hooks/useLocalStorage.ts` — localStorage 추상화 훅
- [ ] `src/hooks/useGeolocation.ts` — 브라우저 Geolocation API 훅
- [ ] `src/components/search/SearchCommand.tsx` — cmdk 기반 검색 팔레트, Ctrl+K / `/` 단축키, 300ms 디바운스
- [ ] `src/components/search/LocationButton.tsx` — 현재 위치 감지 버튼, 권한 거부 시 토스트 안내

#### 5단계: 현재 날씨 표시 (MVP 완성)

- [ ] `src/hooks/useWeather.ts` — 날씨 데이터 패칭, 10분 자동 갱신, 지역 전환 로딩 상태
- [ ] `src/components/weather/WeatherIcon.tsx` — 날씨 코드 → Lucide 아이콘 매핑, 크기 prop
- [ ] `src/components/weather/CurrentWeather.tsx` — 기온(64–80px Geist Mono), 아이콘, 상태 텍스트, 체감온도, 최고/최저
- [ ] `src/app/page.tsx` — 검색 + 현재 날씨 연동, URL 쿼리 파라미터(`?city=`) 처리, 기본 지역(서울)

---

### Phase 2 — 예보와 상세 정보

#### 6단계: 시간별 예보

- [ ] `src/components/weather/HourlyForecast.tsx` — 24시간 가로 스크롤, 스크롤 스냅, 카드 너비 80px
- [ ] 각 카드: 시각(오전/오후), 날씨 아이콘, 기온, 강수 확률(있을 경우)

#### 7단계: 주간 예보

- [ ] `src/components/weather/TemperatureBar.tsx` — 5일 전체 온도 범위 기준 상대적 막대 시각화
- [ ] `src/components/weather/DailyForecast.tsx` — 5일 세로 리스트, 요일/아이콘/온도 범위 바/강수 확률

#### 8단계: 상세 정보 그리드

- [ ] `src/components/weather/WeatherDetail.tsx` — 습도, 풍속/풍향, 기압, 가시거리, UV 지수, 일출/일몰
- [ ] 2열 그리드(모바일) / 3열 그리드(데스크톱), 글래스카드 스타일

#### 9단계: 로딩 & 에러 상태

- [ ] 스켈레톤 UI 컴포넌트 (shimmer 애니메이션, 기온/카드 자리)
- [ ] 에러 상태 컴포넌트 ("날씨 정보를 불러올 수 없습니다" + 재시도 버튼)
- [ ] 지역 전환 로딩 (opacity 0.5 → 1.0 트랜지션)

---

### Phase 3 — 사용자 편의 기능

#### 10단계: 즐겨찾기 & 최근 검색

- [ ] `src/hooks/useFavorites.ts` — localStorage, 최대 5개, 별표 토글
- [ ] 검색 팔레트에 즐겨찾기 목록 섹션 추가
- [ ] 최근 검색 3개 섹션 추가 (중복 갱신, 개별/전체 삭제)

#### 11단계: 온도 단위 전환 & 다크모드

- [ ] °C / °F 토글 (localStorage 저장, 전체 컴포넌트 반영)
- [ ] 다크모드 토글 (`next-themes`, 시스템 설정 기본값)
- [ ] 글래스카드 다크(`bg-white/10`) / 라이트(`bg-white/70`) 모드 대응

---

### Phase 4 — 완성도와 배포

#### 12단계: 애니메이션 완성

- [ ] `WeatherIcon.tsx` Framer Motion 애니메이션 (맑음: 20초 회전, 비: 부유, 눈: 흔들림)
- [ ] 카드 등장 stagger 애니메이션 (50ms 간격, 아래→위 페이드인)
- [ ] `prefers-reduced-motion` 미디어 쿼리 대응 (모든 애니메이션 비활성화)

#### 13단계: SEO & 공유

- [ ] `generateMetadata` — 도시별 동적 title, description, og:title, og:description
- [ ] URL 쿼리 파라미터(`?city=Seoul`) 공유 버튼 (클립보드 복사 + 토스트)
- [ ] `public/og-image.png` OG 이미지 설정

#### 14단계: Vercel 배포

- [ ] `next.config.ts` 최적화 (이미지 도메인, 헤더 설정)
- [ ] 환경 변수 Vercel 대시보드 설정 가이드
- [ ] 빌드 검증 (`npm run build`) 및 경고 해결
- [ ] Vercel 배포 (`vercel --prod`) 및 도메인 연결
