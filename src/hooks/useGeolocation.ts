"use client";

import { useState, useCallback } from "react";

interface GeolocationState {
  lat: number | null;
  lon: number | null;
  isLoading: boolean;
  error: string | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    lat: null,
    lon: null,
    isLoading: false,
    error: null,
  });

  const getCurrentPosition = useCallback(() => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        error: "이 브라우저는 위치 감지를 지원하지 않습니다.",
      }));
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          isLoading: false,
          error: null,
        });
      },
      (err) => {
        let message = "위치 정보를 가져올 수 없습니다.";
        if (err.code === GeolocationPositionError.PERMISSION_DENIED) {
          message = "위치 권한이 거부되었습니다. 기본 지역(서울)의 날씨를 표시합니다.";
        } else if (err.code === GeolocationPositionError.TIMEOUT) {
          message = "위치 감지 시간이 초과되었습니다.";
        }
        setState({ lat: null, lon: null, isLoading: false, error: message });
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  }, []);

  return { ...state, getCurrentPosition };
}
