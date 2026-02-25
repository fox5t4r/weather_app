"use client";

import { LocateFixed, Loader2 } from "lucide-react";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useEffect } from "react";
import { toast } from "sonner";
import type { FavoriteCity } from "@/types/weather";

interface LocationButtonProps {
  onLocate: (city: FavoriteCity) => void;
}

export default function LocationButton({ onLocate }: LocationButtonProps) {
  const { lat, lon, isLoading, error, getCurrentPosition } = useGeolocation();

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  useEffect(() => {
    if (lat === null || lon === null) return;

    async function reverseGeocode() {
      try {
        const res = await fetch(`/api/geocode?q=${lat},${lon}`);
        if (!res.ok) throw new Error("역지오코딩 실패");

        // 좌표로 직접 날씨 조회 (도시명 없이도 동작)
        const city: FavoriteCity = {
          name: "현재 위치",
          localName: "현재 위치",
          country: "",
          lat: lat!,
          lon: lon!,
        };

        // 역지오코딩으로 실제 도시명 획득 시도
        const geoRes = await fetch(
          `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1`
        );
        // 클라이언트에서 직접 OWM 호출은 API 키 노출 위험 — 서버 경유
        const reverseRes = await fetch(`/api/geocode?q=${lat},${lon}`);
        if (reverseRes.ok) {
          const data = await reverseRes.json();
          if (data.results?.[0]) {
            const r = data.results[0];
            city.name = r.name;
            city.localName = r.localName;
            city.country = r.country;
            city.state = r.state;
          }
        }

        onLocate(city);
        toast.success(`${city.localName || city.name}의 날씨를 불러옵니다.`);
      } catch {
        // 역지오코딩 실패해도 좌표로 날씨 조회는 가능
        onLocate({ name: "현재 위치", localName: "현재 위치", country: "", lat: lat!, lon: lon! });
      }
    }

    reverseGeocode();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lon]);

  return (
    <button
      onClick={getCurrentPosition}
      disabled={isLoading}
      className="glass-card flex items-center justify-center p-3 transition-all duration-200 hover:bg-white/20 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
      aria-label="현재 위치로 날씨 확인"
      title="현재 위치 감지"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" style={{ color: "var(--text-primary)" }} />
      ) : (
        <LocateFixed className="h-4 w-4" style={{ color: "var(--text-primary)" }} />
      )}
    </button>
  );
}
