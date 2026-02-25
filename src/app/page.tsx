"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import DynamicBackground from "@/components/background/DynamicBackground";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SearchCommand from "@/components/search/SearchCommand";
import LocationButton from "@/components/search/LocationButton";
import CurrentWeather from "@/components/weather/CurrentWeather";
import HourlyForecast from "@/components/weather/HourlyForecast";
import DailyForecast from "@/components/weather/DailyForecast";
import WeatherDetail from "@/components/weather/WeatherDetail";
import WeatherSkeleton from "@/components/weather/WeatherSkeleton";
import { useWeather } from "@/hooks/useWeather";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { FavoriteCity, TemperatureUnit } from "@/types/weather";

const DEFAULT_CITY: FavoriteCity = {
  name: "Seoul",
  localName: "서울",
  country: "KR",
  lat: 37.5665,
  lon: 126.978,
};

function WeatherApp() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [unit, setUnit, isUnitHydrated] = useLocalStorage<TemperatureUnit>("wf_unit", "C");
  const [selectedCity, setSelectedCity] = useState<FavoriteCity | null>(null);
  const [lastCity, setLastCity, isLastCityHydrated] = useLocalStorage<FavoriteCity | null>("wf_last_city", null);

  useEffect(() => {
    if (!isLastCityHydrated) return;

    const latParam = searchParams.get("lat");
    const lonParam = searchParams.get("lon");
    const cityParam = searchParams.get("city");

    if (latParam && lonParam) {
      setSelectedCity({
        name: cityParam ?? "선택된 위치",
        localName: cityParam ?? "선택된 위치",
        country: "",
        lat: parseFloat(latParam),
        lon: parseFloat(lonParam),
      });
    } else if (lastCity) {
      setSelectedCity(lastCity);
    } else {
      setSelectedCity(DEFAULT_CITY);
    }
  }, [isLastCityHydrated, searchParams, lastCity]);

  const activeCity = selectedCity ?? DEFAULT_CITY;
  const activeUnit = isUnitHydrated ? unit : "C";
  const { data, isLoading, isRefreshing, error, refetch } = useWeather(activeCity.lat, activeCity.lon);

  function handleCitySelect(city: FavoriteCity) {
    setSelectedCity(city);
    setLastCity(city);
    // URL 업데이트 (공유 기능)
    const params = new URLSearchParams();
    params.set("lat", city.lat.toString());
    params.set("lon", city.lon.toString());
    params.set("city", city.localName || city.name);
    router.replace(`/?${params.toString()}`, { scroll: false });
  }

  function handleUnitToggle() {
    setUnit((prev) => (prev === "C" ? "F" : "C"));
  }

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const weatherCode = data?.current.weather.code;
  const displayCityName = data?.location.name ?? activeCity.localName ?? activeCity.name;

  return (
    <DynamicBackground weatherCode={weatherCode}>
      <Header unit={activeUnit} onUnitToggle={handleUnitToggle} />

      <main className="mx-auto max-w-2xl">
        {/* 검색 영역 */}
        <div className="flex gap-2 px-4 pt-4">
          <div className="flex-1">
            <SearchCommand onSelect={handleCitySelect} currentCity={displayCityName} />
          </div>
          <LocationButton onLocate={handleCitySelect} />
        </div>

        {/* 로딩 상태 */}
        {isLoading && !data && <WeatherSkeleton />}

        {/* 에러 상태 (데이터 없을 때만) */}
        {error && !data && (
          <div className="mt-16 flex flex-col items-center gap-4 px-4 text-center">
            <p className="text-lg font-medium" style={{ color: "var(--text-primary)" }}>
              날씨 정보를 불러올 수 없습니다
            </p>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{error}</p>
            <button
              onClick={refetch}
              className="glass-card px-6 py-2.5 text-sm font-medium transition-all hover:bg-white/20 active:scale-95"
              style={{ color: "var(--text-primary)" }}
            >
              다시 시도
            </button>
          </div>
        )}

        {/* 날씨 데이터 */}
        {data && (
          <>
            <CurrentWeather data={data} unit={activeUnit} isRefreshing={isRefreshing} />
            <HourlyForecast hourly={data.hourly} unit={activeUnit} />
            <DailyForecast daily={data.daily} unit={activeUnit} />
            <WeatherDetail current={data.current} />
          </>
        )}
      </main>

      <Footer
        updatedAt={data?.updatedAt}
        cityName={displayCityName}
        lat={activeCity.lat}
        lon={activeCity.lon}
      />

      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: "rgba(15,20,40,0.92)",
            border: "1px solid rgba(255,255,255,0.15)",
            color: "rgba(255,255,255,0.9)",
          },
        }}
      />
    </DynamicBackground>
  );
}

export default function Page() {
  return (
    <Suspense>
      <WeatherApp />
    </Suspense>
  );
}
