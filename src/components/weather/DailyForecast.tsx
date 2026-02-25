"use client";

import WeatherIcon from "./WeatherIcon";
import TemperatureBar from "./TemperatureBar";
import { formatDayOfWeek, formatTempValue } from "@/lib/utils";
import { getWeatherMapping } from "@/lib/weatherMapping";
import type { DailyForecast as DailyForecastType, TemperatureUnit } from "@/types/weather";

interface DailyForecastProps {
  daily: DailyForecastType[];
  unit: TemperatureUnit;
}

export default function DailyForecast({ daily, unit }: DailyForecastProps) {
  const globalMin = Math.min(...daily.map((d) => d.tempMin));
  const globalMax = Math.max(...daily.map((d) => d.tempMax));

  return (
    <section className="px-4 mb-4" aria-label="5일 예보">
      <h2
        className="mb-3 text-xs font-semibold uppercase tracking-wider"
        style={{ color: "var(--text-secondary)" }}
      >
        5일 예보
      </h2>

      <div className="glass-card divide-y" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        {daily.map((item, idx) => {
          const mapping = getWeatherMapping(item.weather.code);
          return (
            <div
              key={item.dt}
              className="flex items-center gap-3 px-4 py-3.5"
              role="row"
              aria-label={`${formatDayOfWeek(item.dt)}, ${mapping.korean}, 최고 ${formatTempValue(item.tempMax, unit)}도, 최저 ${formatTempValue(item.tempMin, unit)}도`}
            >
              {/* 요일 */}
              <span
                className="w-14 shrink-0 text-sm font-medium"
                style={{ color: idx === 0 ? "var(--text-primary)" : "var(--text-secondary)" }}
              >
                {formatDayOfWeek(item.dt)}
              </span>

              {/* 날씨 아이콘 */}
              <WeatherIcon
                iconKey={mapping.iconKey}
                size={20}
                style={{ color: "var(--text-primary)" }}
                className="shrink-0"
                aria-label={mapping.korean}
              />

              {/* 강수 확률 */}
              <span
                className="w-10 shrink-0 text-xs text-right"
                style={{ color: item.pop > 0.3 ? "var(--accent-cool)" : "var(--text-muted)" }}
              >
                {item.pop > 0.05 ? `${Math.round(item.pop * 100)}%` : ""}
              </span>

              {/* 최저 기온 */}
              <span
                className="w-10 shrink-0 text-right text-sm"
                style={{
                  fontFamily: "var(--font-geist-mono), monospace",
                  color: "var(--text-secondary)",
                }}
              >
                {formatTempValue(item.tempMin, unit)}°
              </span>

              {/* 온도 범위 바 */}
              <div className="flex-1">
                <TemperatureBar
                  tempMin={item.tempMin}
                  tempMax={item.tempMax}
                  globalMin={globalMin}
                  globalMax={globalMax}
                />
              </div>

              {/* 최고 기온 */}
              <span
                className="w-10 shrink-0 text-sm font-medium"
                style={{
                  fontFamily: "var(--font-geist-mono), monospace",
                  color: "var(--text-primary)",
                }}
              >
                {formatTempValue(item.tempMax, unit)}°
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
