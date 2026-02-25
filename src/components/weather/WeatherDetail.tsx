"use client";

import { Droplets, Wind, Gauge, Eye, Sunrise, Sunset, Zap } from "lucide-react";
import { degToDirection, metersToKm, formatTime, getUviLabel, getUviColor } from "@/lib/utils";
import type { CurrentWeather } from "@/types/weather";

interface WeatherDetailProps {
  current: CurrentWeather;
}

interface DetailCard {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  colorClass?: string;
}

export default function WeatherDetail({ current }: WeatherDetailProps) {
  const cards: DetailCard[] = [
    {
      icon: <Droplets size={18} />,
      label: "습도",
      value: `${current.humidity}%`,
      sub: current.humidity >= 70 ? "높음" : current.humidity <= 30 ? "낮음" : "보통",
    },
    {
      icon: <Wind size={18} />,
      label: "바람",
      value: `${current.windSpeed.toFixed(1)} m/s`,
      sub: degToDirection(current.windDeg),
    },
    {
      icon: <Gauge size={18} />,
      label: "기압",
      value: `${current.pressure} hPa`,
      sub: current.pressure >= 1013 ? "고기압" : "저기압",
    },
    {
      icon: <Eye size={18} />,
      label: "가시거리",
      value: metersToKm(current.visibility),
      sub: current.visibility >= 10000 ? "매우 좋음" : current.visibility >= 5000 ? "보통" : "나쁨",
    },
    {
      icon: <Zap size={18} />,
      label: "자외선",
      value: `UV ${Math.round(current.uvi)}`,
      sub: getUviLabel(current.uvi),
      colorClass: getUviColor(current.uvi),
    },
    {
      icon: <Sunrise size={18} />,
      label: "일출",
      value: formatTime(current.sunrise),
    },
    {
      icon: <Sunset size={18} />,
      label: "일몰",
      value: formatTime(current.sunset),
    },
  ];

  return (
    <section className="px-4 mb-4" aria-label="상세 날씨 정보">
      <h2
        className="mb-3 text-xs font-semibold uppercase tracking-wider"
        style={{ color: "var(--text-secondary)" }}
      >
        상세 정보
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="glass-card flex flex-col gap-2 p-4"
            aria-label={`${card.label}: ${card.value}`}
          >
            <div className="flex items-center gap-2" style={{ color: "var(--text-secondary)" }}>
              {card.icon}
              <span className="text-xs font-medium">{card.label}</span>
            </div>
            <span
              className={`text-lg font-medium ${card.colorClass ?? ""}`}
              style={{
                fontFamily: "var(--font-geist-mono), monospace",
                color: card.colorClass ? undefined : "var(--text-primary)",
              }}
            >
              {card.value}
            </span>
            {card.sub && (
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                {card.sub}
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
