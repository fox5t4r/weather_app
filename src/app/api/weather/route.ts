import { NextRequest, NextResponse } from "next/server";
import { getWeatherMapping } from "@/lib/weatherMapping";
import type { WeatherResponse } from "@/types/weather";

const OWM_BASE = "https://api.openweathermap.org";

interface OWMCurrentResponse {
  name: string;
  sys: { country: string; sunrise: number; sunset: number };
  coord: { lat: number; lon: number };
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
    pressure: number;
  };
  wind: { speed: number; deg: number };
  visibility: number;
  weather: Array<{ id: number; main: string; description: string; icon: string }>;
  uvi?: number;
}

interface OWMForecastItem {
  dt: number;
  main: { temp: number; temp_min: number; temp_max: number };
  weather: Array<{ id: number; icon: string; description: string }>;
  pop: number;
}

interface OWMForecastResponse {
  list: OWMForecastItem[];
  city: { name: string; country: string; coord: { lat: number; lon: number } };
}

function buildErrorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.OPENWEATHERMAP_API_KEY;
  if (!apiKey || apiKey === "your_api_key_here") {
    return buildErrorResponse("서비스 설정 오류: API 키가 설정되지 않았습니다.", 500);
  }

  const { searchParams } = request.nextUrl;
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  if (!lat || !lon) {
    return buildErrorResponse("유효하지 않은 위치입니다. lat, lon 파라미터가 필요합니다.", 400);
  }

  const latNum = parseFloat(lat);
  const lonNum = parseFloat(lon);
  if (isNaN(latNum) || isNaN(lonNum) || latNum < -90 || latNum > 90 || lonNum < -180 || lonNum > 180) {
    return buildErrorResponse("유효하지 않은 좌표값입니다.", 400);
  }

  const commonParams = `lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=kr`;

  try {
    const [currentRes, forecastRes] = await Promise.all([
      fetch(`${OWM_BASE}/data/2.5/weather?${commonParams}`, { next: { revalidate: 600 } }),
      fetch(`${OWM_BASE}/data/2.5/forecast?${commonParams}`, { next: { revalidate: 600 } }),
    ]);

    if (currentRes.status === 429 || forecastRes.status === 429) {
      return buildErrorResponse("API 호출 한도를 초과했습니다. 잠시 후 다시 시도해주세요.", 429);
    }

    if (!currentRes.ok || !forecastRes.ok) {
      return buildErrorResponse("날씨 데이터를 불러오는 데 실패했습니다.", 503);
    }

    const [current, forecast]: [OWMCurrentResponse, OWMForecastResponse] = await Promise.all([
      currentRes.json(),
      forecastRes.json(),
    ]);

    const weatherCode = current.weather[0]?.id ?? 800;
    const mapping = getWeatherMapping(weatherCode);

    const hourly = forecast.list.slice(0, 8).map((item) => ({
      dt: item.dt,
      temp: item.main.temp,
      pop: item.pop,
      weather: {
        code: item.weather[0]?.id ?? 800,
        icon: item.weather[0]?.icon ?? "01d",
      },
    }));

    // 5일 예보: 3시간 간격 데이터를 날짜별로 집계
    const dailyMap = new Map<string, { dt: number; temps: number[]; pops: number[]; weatherCode: number; icon: string; description: string }>();

    for (const item of forecast.list) {
      const date = new Date(item.dt * 1000);
      const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

      if (!dailyMap.has(dateKey)) {
        dailyMap.set(dateKey, {
          dt: item.dt,
          temps: [],
          pops: [],
          weatherCode: item.weather[0]?.id ?? 800,
          icon: item.weather[0]?.icon ?? "01d",
          description: item.weather[0]?.description ?? "",
        });
      }

      const entry = dailyMap.get(dateKey)!;
      entry.temps.push(item.main.temp);
      entry.pops.push(item.pop);
    }

    const daily = Array.from(dailyMap.values())
      .slice(0, 5)
      .map((entry) => ({
        dt: entry.dt,
        tempMin: Math.min(...entry.temps),
        tempMax: Math.max(...entry.temps),
        pop: Math.max(...entry.pops),
        weather: {
          code: entry.weatherCode,
          icon: entry.icon,
          description: getWeatherMapping(entry.weatherCode).korean,
        },
      }));

    const response: WeatherResponse = {
      location: {
        name: current.name,
        country: current.sys.country,
        lat: current.coord.lat,
        lon: current.coord.lon,
      },
      current: {
        temp: current.main.temp,
        feelsLike: current.main.feels_like,
        tempMin: current.main.temp_min,
        tempMax: current.main.temp_max,
        humidity: current.main.humidity,
        pressure: current.main.pressure,
        windSpeed: current.wind.speed,
        windDeg: current.wind.deg,
        visibility: current.visibility,
        uvi: current.uvi ?? 0,
        sunrise: current.sys.sunrise,
        sunset: current.sys.sunset,
        weather: {
          code: weatherCode,
          main: current.weather[0]?.main ?? "Clear",
          description: mapping.korean,
          icon: mapping.iconKey,
        },
      },
      hourly,
      daily,
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json(response, {
      headers: {
        "Cache-Control": "public, s-maxage=600, stale-while-revalidate=60",
      },
    });
  } catch (error) {
    console.error("[/api/weather] 오류:", error);
    return buildErrorResponse("네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.", 503);
  }
}
