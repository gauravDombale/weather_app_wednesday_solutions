import axios from "axios";
import type { WeatherProvider, WeatherData, ConditionCode } from "../types";
import { WeatherProviderError, CityNotFoundError, CONDITION_ICONS } from "../types";

const BASE_URL = "https://api.weatherapi.com/v1/current.json";

function mapConditionText(text: string, code: number): ConditionCode {
  const t = text.toLowerCase();
  if (t.includes("thunder") || t.includes("storm")) return "thunderstorm";
  if (t.includes("blizzard") || t.includes("snow") || t.includes("sleet") || t.includes("ice")) return "snow";
  if (t.includes("drizzle") || t.includes("mist") || t.includes("light rain")) return "drizzle";
  if (t.includes("rain") || t.includes("shower")) return "rain";
  if (t.includes("fog")) return "fog";
  if (t.includes("overcast") || t.includes("cloudy")) {
    if (code === 1003) return "partly-cloudy";
    return "cloudy";
  }
  if (t.includes("partly")) return "partly-cloudy";
  if (t.includes("sunny") || t.includes("clear")) return "clear";
  return "unknown";
}

export class WeatherApiProvider implements WeatherProvider {
  readonly name = "WeatherAPI.com";

  private get apiKey(): string | undefined {
    return process.env.WEATHERAPI_KEY;
  }

  isAvailable(): boolean {
    const key = this.apiKey;
    return !!key && key !== "your_weatherapi_key_here";
  }

  async getWeather(city: string): Promise<WeatherData> {
    if (!this.isAvailable()) {
      throw new WeatherProviderError(this.name, "API key not configured");
    }

    try {
      const response = await axios.get(BASE_URL, {
        params: {
          key: this.apiKey,
          q: city,
          aqi: "no",
        },
        timeout: 8000,
      });

      const d = response.data;
      const loc = d.location;
      const current = d.current;
      const conditionText: string = current.condition.text;
      const conditionCode = mapConditionText(conditionText, current.condition.code);

      return {
        city: loc.name,
        country: loc.country,
        temperature: Math.round(current.temp_c),
        feelsLike: Math.round(current.feelslike_c),
        humidity: current.humidity,
        windSpeed: Math.round(current.wind_kph),
        windDirection: current.wind_degree,
        description: conditionText.toLowerCase(),
        conditionCode,
        visibility: Math.round(current.vis_km),
        pressure: Math.round(current.pressure_mb),
        icon: CONDITION_ICONS[conditionCode],
        provider: this.name,
      };
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const code: number | undefined = err.response?.data?.error?.code;
        if (err.response?.status === 400 || code === 1006) {
          throw new CityNotFoundError(city);
        }
        throw new WeatherProviderError(
          this.name,
          err.response?.data?.error?.message ?? err.message,
          err
        );
      }
      throw new WeatherProviderError(this.name, "Unknown error", err);
    }
  }
}
