export interface WeatherData {
  city: string;
  country: string;
  temperature: number; // Celsius
  feelsLike: number; // Celsius
  humidity: number; // %
  windSpeed: number; // km/h
  windDirection: number; // degrees
  description: string;
  conditionCode: string; // normalized condition key
  visibility: number; // km
  pressure: number; // hPa
  icon: string; // emoji representation
  provider: string; // which provider served this data
  cachedAt?: number; // unix timestamp, set when served from cache
}

export interface WeatherProvider {
  name: string;
  isAvailable(): boolean;
  getWeather(city: string): Promise<WeatherData>;
}

export class WeatherProviderError extends Error {
  constructor(
    public readonly providerName: string,
    message: string,
    public readonly cause?: unknown
  ) {
    super(`[${providerName}] ${message}`);
    this.name = "WeatherProviderError";
  }
}

export class AllProvidersFailedError extends Error {
  constructor(public readonly errors: WeatherProviderError[]) {
    super(
      `All weather providers failed: ${errors.map((e) => e.message).join(" | ")}`
    );
    this.name = "AllProvidersFailedError";
  }
}

export class CityNotFoundError extends Error {
  constructor(public readonly city: string) {
    super(`City not found: "${city}"`);
    this.name = "CityNotFoundError";
  }
}

/** Mapping from raw condition strings → normalized condition code */
export type ConditionCode =
  | "clear"
  | "partly-cloudy"
  | "cloudy"
  | "rain"
  | "drizzle"
  | "thunderstorm"
  | "snow"
  | "mist"
  | "fog"
  | "unknown";

export const CONDITION_ICONS: Record<ConditionCode, string> = {
  clear: "☀️",
  "partly-cloudy": "⛅",
  cloudy: "☁️",
  rain: "🌧️",
  drizzle: "🌦️",
  thunderstorm: "⛈️",
  snow: "❄️",
  mist: "🌫️",
  fog: "🌫️",
  unknown: "🌡️",
};
