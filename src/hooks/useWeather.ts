"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { WeatherResponse } from "@/types/weather";

const REFRESH_INTERVAL_MS = 10 * 60 * 1000; // 10분

interface UseWeatherState {
  data: WeatherResponse | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
}

export function useWeather(lat: number | null, lon: number | null) {
  const [state, setState] = useState<UseWeatherState>({
    data: null,
    isLoading: false,
    isRefreshing: false,
    error: null,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchWeather = useCallback(async (isBackground = false) => {
    if (lat === null || lon === null) return;

    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setState((prev) => ({
      ...prev,
      isLoading: !isBackground && !prev.data,
      isRefreshing: isBackground || !!prev.data,
      error: null,
    }));

    try {
      const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}`, {
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "날씨 정보를 불러올 수 없습니다.");
      }

      const data: WeatherResponse = await res.json();
      setState({ data, isLoading: false, isRefreshing: false, error: null });
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setState((prev) => ({
        ...prev,
        isLoading: false,
        isRefreshing: false,
        error: (err as Error).message,
      }));
    }
  }, [lat, lon]);

  useEffect(() => {
    if (lat === null || lon === null) return;

    fetchWeather(false);

    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => fetchWeather(true), REFRESH_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [lat, lon, fetchWeather]);

  return { ...state, refetch: () => fetchWeather(false) };
}
