import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, formatDistanceToNow } from "date-fns"
import { ko } from "date-fns/locale"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function celsiusToFahrenheit(celsius: number): number {
  return Math.round((celsius * 9) / 5 + 32)
}

export function formatTemp(celsius: number, unit: "C" | "F"): string {
  if (unit === "F") return `${celsiusToFahrenheit(celsius)}°F`
  return `${Math.round(celsius)}°C`
}

export function formatTempValue(celsius: number, unit: "C" | "F"): number {
  if (unit === "F") return celsiusToFahrenheit(celsius)
  return Math.round(celsius)
}

const WIND_DIRECTIONS = ["북", "북북동", "북동", "동북동", "동", "동남동", "남동", "남남동", "남", "남남서", "남서", "서남서", "서", "서북서", "북서", "북북서"]

export function degToDirection(deg: number): string {
  const index = Math.round(deg / 22.5) % 16
  return WIND_DIRECTIONS[index]
}

export function metersToKm(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)}km`
  return `${meters}m`
}

export function formatTime(unixTimestamp: number, timezone?: number): string {
  const date = new Date((unixTimestamp + (timezone ?? 0)) * 1000)
  return format(date, "HH:mm")
}

export function formatHour(unixTimestamp: number): string {
  const date = new Date(unixTimestamp * 1000)
  const hour = date.getHours()
  if (hour === 0) return "자정"
  if (hour === 12) return "정오"
  if (hour < 12) return `오전 ${hour}시`
  return `오후 ${hour - 12}시`
}

export function formatDayOfWeek(unixTimestamp: number): string {
  const date = new Date(unixTimestamp * 1000)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)

  if (date.toDateString() === today.toDateString()) return "오늘"
  if (date.toDateString() === tomorrow.toDateString()) return "내일"
  return format(date, "EEEE", { locale: ko })
}

export function formatUpdatedAt(isoString: string): string {
  try {
    const date = new Date(isoString)
    return formatDistanceToNow(date, { addSuffix: true, locale: ko })
  } catch {
    return "방금 전"
  }
}

export function getUviLabel(uvi: number): string {
  if (uvi <= 2) return "낮음"
  if (uvi <= 5) return "보통"
  if (uvi <= 7) return "높음"
  if (uvi <= 10) return "매우 높음"
  return "위험"
}

export function getUviColor(uvi: number): string {
  if (uvi <= 2) return "text-green-300"
  if (uvi <= 5) return "text-yellow-300"
  if (uvi <= 7) return "text-orange-300"
  if (uvi <= 10) return "text-red-400"
  return "text-purple-400"
}

