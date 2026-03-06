import axios from "axios";
import type { WeatherProvider, WeatherData, ConditionCode } from "../types";
import { WeatherProviderError, CityNotFoundError, CONDITION_ICONS } from "../types";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

/**
 * WMO Weather interpretation codes → ConditionCode
 * https://open-meteo.com/en/docs#weathervariables
 */
function mapWmoCode(code: number): ConditionCode {
  if (code === 0) return "clear";
  if (code === 1 || code === 2) return "partly-cloudy";
  if (code === 3) return "cloudy";
  if (code >= 45 && code <= 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if (code >= 61 && code <= 67) return "rain";
  if (code >= 71 && code <= 77) return "snow";
  if (code >= 80 && code <= 82) return "rain";
  if (code >= 85 && code <= 86) return "snow";
  if (code >= 95 && code <= 99) return "thunderstorm";
  return "unknown";
}

function wmoDescription(code: number): string {
  const map: Record<number, string> = {
    0: "clear sky",
    1: "mainly clear",
    2: "partly cloudy",
    3: "overcast",
    45: "foggy",
    48: "depositing rime fog",
    51: "light drizzle",
    53: "moderate drizzle",
    55: "dense drizzle",
    61: "slight rain",
    63: "moderate rain",
    65: "heavy rain",
    71: "slight snow fall",
    73: "moderate snow fall",
    75: "heavy snow fall",
    77: "snow grains",
    80: "slight rain showers",
    81: "moderate rain showers",
    82: "violent rain showers",
    85: "slight snow showers",
    86: "heavy snow showers",
    95: "thunderstorm",
    96: "thunderstorm with slight hail",
    99: "thunderstorm with heavy hail",
  };
  return map[code] ?? "unknown conditions";
}

export class OpenMeteoProvider implements WeatherProvider {
  readonly name = "Open-Meteo";

  /** Always available — no API key required */
  isAvailable(): boolean {
    return true;
  }

  async getWeather(city: string): Promise<WeatherData> {
    // Step 1: Geocode the city name
    let geoData: {
      id: number;
      name: string;
      country: string;
      country_code: string;
      latitude: number;
      longitude: number;
    };

    try {
      const geoResponse = await axios.get(GEOCODING_URL, {
        params: { name: city, count: 1, language: "en", format: "json" },
        timeout: 8000,
      });

      const results = geoResponse.data?.results;
      if (!results || results.length === 0) {
        throw new CityNotFoundError(city);
      }
      geoData = results[0];
    } catch (err) {
      if (err instanceof CityNotFoundError) throw err;
      if (axios.isAxiosError(err)) {
        throw new WeatherProviderError(this.name, `Geocoding failed: ${err.message}`, err);
      }
      throw new WeatherProviderError(this.name, "Geocoding unknown error", err);
    }

    // Step 2: Fetch weather using coordinates
    try {
      const weatherResponse = await axios.get(WEATHER_URL, {
        params: {
          latitude: geoData.latitude,
          longitude: geoData.longitude,
          current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "weather_code",
            "surface_pressure",
            "wind_speed_10m",
            "wind_direction_10m",
            "visibility",
          ].join(","),
          wind_speed_unit: "kmh",
          timezone: "auto",
        },
        timeout: 8000,
      });

      const current = weatherResponse.data.current;
      const wmoCode: number = current.weather_code;
      const conditionCode = mapWmoCode(wmoCode);

      return {
        city: geoData.name,
        country: geoData.country_code ?? geoData.country,
        temperature: Math.round(current.temperature_2m),
        feelsLike: Math.round(current.apparent_temperature),
        humidity: Math.round(current.relative_humidity_2m),
        windSpeed: Math.round(current.wind_speed_10m),
        windDirection: current.wind_direction_10m ?? 0,
        description: wmoDescription(wmoCode),
        conditionCode,
        visibility: Math.round((current.visibility ?? 0) / 1000), // m → km
        pressure: Math.round(current.surface_pressure),
        icon: CONDITION_ICONS[conditionCode],
        provider: this.name,
      };
    } catch (err) {
      if (err instanceof CityNotFoundError) throw err;
      if (axios.isAxiosError(err)) {
        throw new WeatherProviderError(this.name, `Weather fetch failed: ${err.message}`, err);
      }
      throw new WeatherProviderError(this.name, "Weather fetch unknown error", err);
    }
  }
}
