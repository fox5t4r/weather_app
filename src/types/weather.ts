export interface WeatherCondition {
  code: number;
  main: string;
  description: string;
  icon: string;
}

export interface CurrentWeather {
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDeg: number;
  visibility: number;
  uvi: number;
  sunrise: number;
  sunset: number;
  weather: WeatherCondition;
}

export interface HourlyForecast {
  dt: number;
  temp: number;
  pop: number;
  weather: {
    code: number;
    icon: string;
  };
}

export interface DailyForecast {
  dt: number;
  tempMin: number;
  tempMax: number;
  pop: number;
  weather: {
    code: number;
    icon: string;
    description: string;
  };
}

export interface WeatherLocation {
  name: string;
  country: string;
  lat: number;
  lon: number;
}

export interface WeatherResponse {
  location: WeatherLocation;
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  updatedAt: string;
}

export interface GeocodingResult {
  name: string;
  localName: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
}

export interface GeocodingResponse {
  results: GeocodingResult[];
}

export type TemperatureUnit = "C" | "F";

export interface FavoriteCity {
  name: string;
  localName: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
}

export interface WeatherTheme {
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
  overlay?: string;
}
