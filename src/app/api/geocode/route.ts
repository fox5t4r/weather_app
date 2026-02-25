import { NextRequest, NextResponse } from "next/server";
import type { GeocodingResponse } from "@/types/weather";

const OWM_BASE = "https://api.openweathermap.org";

interface OWMGeoResult {
  name: string;
  local_names?: Record<string, string>;
  country: string;
  state?: string;
  lat: number;
  lon: number;
}

// 인메모리 캐시 (1시간 TTL)
const geocodeCache = new Map<string, { data: GeocodingResponse; expiresAt: number }>();
const CACHE_TTL_MS = 3600 * 1000;

function buildErrorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.OPENWEATHERMAP_API_KEY;
  if (!apiKey || apiKey === "your_api_key_here") {
    return buildErrorResponse("서비스 설정 오류: API 키가 설정되지 않았습니다.", 500);
  }

  const { searchParams } = request.nextUrl;
  const query = searchParams.get("q");

  if (!query || query.trim().length < 1) {
    return buildErrorResponse("검색어를 입력해주세요.", 400);
  }

  const cacheKey = query.trim().toLowerCase();
  const cached = geocodeCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.data, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=300" },
    });
  }

  try {
    const res = await fetch(
      `${OWM_BASE}/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${apiKey}`
    );

    if (res.status === 429) {
      return buildErrorResponse("API 호출 한도를 초과했습니다. 잠시 후 다시 시도해주세요.", 429);
    }

    if (!res.ok) {
      return buildErrorResponse("지역 검색에 실패했습니다.", 503);
    }

    const raw: OWMGeoResult[] = await res.json();

    const response: GeocodingResponse = {
      results: raw.map((item) => ({
        name: item.name,
        localName: item.local_names?.ko ?? item.local_names?.en ?? item.name,
        country: item.country,
        state: item.state,
        lat: item.lat,
        lon: item.lon,
      })),
    };

    geocodeCache.set(cacheKey, { data: response, expiresAt: Date.now() + CACHE_TTL_MS });

    return NextResponse.json(response, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=300" },
    });
  } catch (error) {
    console.error("[/api/geocode] 오류:", error);
    return buildErrorResponse("네트워크 오류가 발생했습니다.", 503);
  }
}
