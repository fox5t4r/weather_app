"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MapPin } from "lucide-react";
import WeatherIcon from "./WeatherIcon";
import { formatTemp, formatTempValue } from "@/lib/utils";
import type { WeatherResponse, TemperatureUnit } from "@/types/weather";

interface CurrentWeatherProps {
  data: WeatherResponse;
  unit: TemperatureUnit;
  isRefreshing?: boolean;
}

export default function CurrentWeather({ data, unit, isRefreshing }: CurrentWeatherProps) {
  const { location, current } = data;
  const reducedMotion = useReducedMotion();

  const fadeUp = reducedMotion
    ? {}
    : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };

  return (
    <section
      className="flex flex-col items-center px-4 py-10 text-center transition-opacity duration-300"
      style={{ opacity: isRefreshing ? 0.6 : 1 }}
      aria-label={`${location.name} 현재 날씨`}
    >
      {/* 도시명 */}
      <motion.div
        className="mb-6 flex items-center gap-1.5"
        {...fadeUp}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <MapPin className="h-4 w-4" style={{ color: "var(--text-secondary)" }} aria-hidden="true" />
        <h1 className="text-lg font-medium tracking-wide" style={{ color: "var(--text-primary)" }}>
          {location.name}
          {location.country && (
            <span className="ml-1.5 text-sm font-normal" style={{ color: "var(--text-secondary)" }}>
              {location.country}
            </span>
          )}
        </h1>
      </motion.div>

      {/* 날씨 아이콘 */}
      <motion.div
        className="mb-4"
        {...fadeUp}
        transition={{ duration: 0.4, delay: 0.05, ease: "easeOut" }}
      >
        <WeatherIcon
          iconKey={current.weather.icon}
          size={80}
          className="drop-shadow-lg"
          style={{ color: "var(--text-primary)" }}
          animated
          aria-label={current.weather.description}
        />
      </motion.div>

      {/* 현재 기온 */}
      <motion.div
        className="mb-2 font-light leading-none"
        style={{
          fontFamily: "var(--font-geist-mono), monospace",
          fontSize: "clamp(64px, 18vw, 96px)",
          color: "var(--text-primary)",
          letterSpacing: "-0.02em",
        }}
        {...fadeUp}
        transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
        aria-label={`현재 기온 ${formatTempValue(current.temp, unit)}도`}
      >
        {formatTempValue(current.temp, unit)}
        <span className="text-4xl font-light opacity-70">{unit === "C" ? "°" : "°F"}</span>
      </motion.div>

      {/* 날씨 상태 텍스트 */}
      <motion.p
        className="mb-4 text-xl font-medium"
        style={{ color: "var(--text-primary)" }}
        {...fadeUp}
        transition={{ duration: 0.4, delay: 0.15, ease: "easeOut" }}
      >
        {current.weather.description}
      </motion.p>

      {/* 체감온도 + 최고/최저 */}
      <motion.div
        className="flex items-center gap-4 text-sm"
        style={{ color: "var(--text-secondary)" }}
        {...fadeUp}
        transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
      >
        <span>체감 {formatTemp(current.feelsLike, unit)}</span>
        <span className="opacity-40">|</span>
        <span>
          최고 <span style={{ color: "var(--accent-warm)" }}>{formatTemp(current.tempMax, unit)}</span>
          {" "}최저 <span style={{ color: "var(--accent-cool)" }}>{formatTemp(current.tempMin, unit)}</span>
        </span>
      </motion.div>
    </section>
  );
}
