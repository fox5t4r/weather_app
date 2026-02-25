"use client";

import WeatherIcon from "./WeatherIcon";
import { formatHour, formatTempValue } from "@/lib/utils";
import { getWeatherMapping } from "@/lib/weatherMapping";
import type { HourlyForecast as HourlyForecastType, TemperatureUnit } from "@/types/weather";

interface HourlyForecastProps {
  hourly: HourlyForecastType[];
  unit: TemperatureUnit;
}

export default function HourlyForecast({ hourly, unit }: HourlyForecastProps) {
  return (
    <section className="px-4 mb-4" aria-label="시간별 예보">
      <h2
        className="mb-3 text-xs font-semibold uppercase tracking-wider"
        style={{ color: "var(--text-secondary)" }}
      >
        시간별 예보
      </h2>

      <div className="glass-card p-4">
        <div
          className="flex gap-3 overflow-x-auto scroll-snap-x hide-scrollbar pb-1"
          role="list"
        >
          {hourly.map((item, idx) => {
            const mapping = getWeatherMapping(item.weather.code);
            const isNow = idx === 0;

            return (
              <div
                key={item.dt}
                className="scroll-snap-start flex shrink-0 flex-col items-center gap-2 rounded-xl px-3 py-3 transition-colors"
                style={{
                  width: "80px",
                  background: isNow ? "rgba(255,255,255,0.15)" : "transparent",
                }}
                role="listitem"
                aria-label={`${formatHour(item.dt)}, ${mapping.korean}, ${formatTempValue(item.temp, unit)}도`}
              >
                {/* 시각 */}
                <span
                  className="text-xs font-medium"
                  style={{ color: isNow ? "var(--text-primary)" : "var(--text-secondary)" }}
                >
                  {isNow ? "지금" : formatHour(item.dt)}
                </span>

                {/* 날씨 아이콘 */}
                <WeatherIcon
                  iconKey={mapping.iconKey}
                  size={22}
                  style={{ color: "var(--text-primary)" }}
                  aria-label={mapping.korean}
                />

                {/* 기온 */}
                <span
                  className="text-sm font-medium"
                  style={{
                    fontFamily: "var(--font-geist-mono), monospace",
                    color: "var(--text-primary)",
                  }}
                >
                  {formatTempValue(item.temp, unit)}°
                </span>

                {/* 강수 확률 */}
                {item.pop > 0.05 && (
                  <span
                    className="text-xs"
                    style={{ color: "var(--accent-cool)" }}
                  >
                    {Math.round(item.pop * 100)}%
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
