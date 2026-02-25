import type { WeatherTheme } from "@/types/weather";

export interface WeatherMappingEntry {
  korean: string;
  iconKey: string;
  theme: WeatherTheme;
}

const THUNDERSTORM_THEME: WeatherTheme = {
  gradientFrom: "#1a1a2e",
  gradientVia: "#2d1b69",
  gradientTo: "#11001c",
};

const DRIZZLE_THEME: WeatherTheme = {
  gradientFrom: "#4a5568",
  gradientVia: "#718096",
  gradientTo: "#a0aec0",
};

const RAIN_THEME: WeatherTheme = {
  gradientFrom: "#2c3e50",
  gradientVia: "#3d5a6e",
  gradientTo: "#4a6fa5",
};

const SNOW_THEME: WeatherTheme = {
  gradientFrom: "#b8d4e8",
  gradientVia: "#d6e8f5",
  gradientTo: "#eaf4fc",
};

const ATMOSPHERE_THEME: WeatherTheme = {
  gradientFrom: "#6b7280",
  gradientVia: "#9ca3af",
  gradientTo: "#d1d5db",
};

const CLEAR_DAY_THEME: WeatherTheme = {
  gradientFrom: "#1e90ff",
  gradientVia: "#87CEEB",
  gradientTo: "#FFD700",
};

const CLEAR_NIGHT_THEME: WeatherTheme = {
  gradientFrom: "#0a0a1a",
  gradientVia: "#0d1b2a",
  gradientTo: "#1a2744",
};

const CLOUDS_THEME: WeatherTheme = {
  gradientFrom: "#4a6fa5",
  gradientVia: "#6b8cba",
  gradientTo: "#8fa8c8",
};

export function getWeatherMapping(code: number): WeatherMappingEntry {
  if (code >= 200 && code <= 232) {
    return { korean: "뇌우", iconKey: "CloudLightning", theme: THUNDERSTORM_THEME };
  }
  if (code >= 300 && code <= 321) {
    return { korean: "이슬비", iconKey: "CloudDrizzle", theme: DRIZZLE_THEME };
  }
  if (code >= 500 && code <= 531) {
    if (code === 511) return { korean: "진눈깨비", iconKey: "CloudSnow", theme: SNOW_THEME };
    if (code >= 502) return { korean: "폭우", iconKey: "CloudRain", theme: RAIN_THEME };
    return { korean: "비", iconKey: "CloudRain", theme: RAIN_THEME };
  }
  if (code >= 600 && code <= 622) {
    return { korean: "눈", iconKey: "Snowflake", theme: SNOW_THEME };
  }
  if (code === 701) return { korean: "안개", iconKey: "CloudFog", theme: ATMOSPHERE_THEME };
  if (code === 711) return { korean: "연기", iconKey: "CloudFog", theme: ATMOSPHERE_THEME };
  if (code === 721) return { korean: "실안개", iconKey: "CloudFog", theme: ATMOSPHERE_THEME };
  if (code === 731 || code === 761) return { korean: "먼지", iconKey: "Wind", theme: ATMOSPHERE_THEME };
  if (code === 741) return { korean: "짙은 안개", iconKey: "CloudFog", theme: ATMOSPHERE_THEME };
  if (code === 751) return { korean: "모래바람", iconKey: "Wind", theme: ATMOSPHERE_THEME };
  if (code === 762) return { korean: "화산재", iconKey: "CloudFog", theme: ATMOSPHERE_THEME };
  if (code === 771) return { korean: "돌풍", iconKey: "Wind", theme: ATMOSPHERE_THEME };
  if (code === 781) return { korean: "토네이도", iconKey: "Tornado", theme: THUNDERSTORM_THEME };
  if (code === 800) {
    return { korean: "맑음", iconKey: "Sun", theme: CLEAR_DAY_THEME };
  }
  if (code === 801) return { korean: "구름 조금", iconKey: "CloudSun", theme: CLOUDS_THEME };
  if (code === 802) return { korean: "구름 많음", iconKey: "Cloud", theme: CLOUDS_THEME };
  if (code === 803 || code === 804) return { korean: "흐림", iconKey: "Cloud", theme: CLOUDS_THEME };

  return { korean: "알 수 없음", iconKey: "Cloud", theme: CLOUDS_THEME };
}

export function getTimeBasedTheme(hour: number): WeatherTheme {
  if (hour >= 4 && hour < 7) {
    return {
      gradientFrom: "#1a1a4e",
      gradientVia: "#6b4c8a",
      gradientTo: "#f4a0a0",
    };
  }
  if (hour >= 7 && hour < 10) {
    return {
      gradientFrom: "#7b68ee",
      gradientVia: "#87ceeb",
      gradientTo: "#fffacd",
    };
  }
  if (hour >= 10 && hour < 17) {
    return {
      gradientFrom: "#1e90ff",
      gradientVia: "#87CEEB",
      gradientTo: "#b0d4f1",
    };
  }
  if (hour >= 17 && hour < 20) {
    return {
      gradientFrom: "#ff6b35",
      gradientVia: "#e91e8c",
      gradientTo: "#2d1b69",
    };
  }
  return {
    gradientFrom: "#0a0a1a",
    gradientVia: "#0d1b2a",
    gradientTo: "#050508",
  };
}

export function getClearTheme(hour: number): WeatherTheme {
  if (hour >= 20 || hour < 4) return CLEAR_NIGHT_THEME;
  return getTimeBasedTheme(hour);
}

export function getWeatherTheme(code: number, hour: number): WeatherTheme {
  if (code === 800) return getClearTheme(hour);
  const mapping = getWeatherMapping(code);
  return mapping.theme;
}
