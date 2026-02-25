"use client";

import { useEffect, useState } from "react";
import { getWeatherTheme, getTimeBasedTheme } from "@/lib/weatherMapping";
import type { WeatherTheme } from "@/types/weather";

interface DynamicBackgroundProps {
  weatherCode?: number;
  children: React.ReactNode;
}

export default function DynamicBackground({ weatherCode, children }: DynamicBackgroundProps) {
  const [theme, setTheme] = useState<WeatherTheme>(() => getTimeBasedTheme(new Date().getHours()));

  useEffect(() => {
    const hour = new Date().getHours();
    const newTheme = weatherCode !== undefined
      ? getWeatherTheme(weatherCode, hour)
      : getTimeBasedTheme(hour);
    setTheme(newTheme);
  }, [weatherCode]);

  const gradientStyle = {
    background: `linear-gradient(to bottom, ${theme.gradientFrom}, ${theme.gradientVia ?? theme.gradientTo}, ${theme.gradientTo})`,
    transition: "background 800ms ease-in-out",
  };

  return (
    <div className="min-h-screen relative" style={gradientStyle}>
      {theme.overlay && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: theme.overlay, transition: "background 800ms ease-in-out" }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
