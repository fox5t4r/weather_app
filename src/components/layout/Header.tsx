"use client";

import { Wind, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import type { TemperatureUnit } from "@/types/weather";

interface HeaderProps {
  unit: TemperatureUnit;
  onUnitToggle: () => void;
}

export default function Header({ unit, onUnitToggle }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  function handleThemeToggle() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="glass-card rounded-none border-x-0 border-t-0 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          {/* 로고 */}
          <div className="flex items-center gap-2">
            <Wind className="h-5 w-5" style={{ color: "var(--text-primary)" }} aria-hidden="true" />
            <span
              className="text-lg font-semibold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              WeatherFlow
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* 다크모드 토글 */}
            {mounted && (
              <button
                onClick={handleThemeToggle}
                className="flex items-center justify-center rounded-full p-2 transition-all duration-200 hover:bg-white/20 active:scale-95"
                style={{ color: "var(--text-primary)", border: "1px solid var(--glass-border)" }}
                aria-label={theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환"}
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            )}

            {/* 온도 단위 토글 */}
            <button
              onClick={onUnitToggle}
              className="flex items-center gap-0.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200 hover:bg-white/20 active:scale-95"
              style={{ color: "var(--text-primary)", border: "1px solid var(--glass-border)" }}
              aria-label={`온도 단위 전환 — 현재 ${unit === "C" ? "섭씨" : "화씨"}`}
            >
              <span className={unit === "C" ? "opacity-100" : "opacity-50"}>°C</span>
              <span className="mx-0.5 opacity-40">/</span>
              <span className={unit === "F" ? "opacity-100" : "opacity-50"}>°F</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
