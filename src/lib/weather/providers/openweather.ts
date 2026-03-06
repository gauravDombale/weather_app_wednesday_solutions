import axios from "axios";
import type { WeatherProvider, WeatherData, ConditionCode } from "../types";
import { WeatherProviderError, CityNotFoundError, CONDITION_ICONS } from "../types";

const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

function mapConditionCode(weatherId: number): ConditionCode {
  if (weatherId >= 200 && weatherId < 300) return "thunderstorm";
  if (weatherId >= 300 && weatherId < 400) return "drizzle";
  if (weatherId >= 500 && weatherId < 600) return "rain";
  if (weatherId >= 600 && weatherId < 700) return "snow";
  if (weatherId === 701 || weatherId === 741) return "fog";
  if (weatherId >= 700 && weatherId < 800) return "mist";
  if (weatherId === 800) return "clear";
  if (weatherId === 801 || weatherId === 802) return "partly-cloudy";
  if (weatherId >= 803) return "cloudy";
  return "unknown";
}

export class OpenWeatherMapProvider implements WeatherProvider {
  readonly name = "OpenWeatherMap";

  private get apiKey(): string | undefined {
    return process.env.OPENWEATHER_API_KEY;
  }

  isAvailable(): boolean {
    const key = this.apiKey;
    return !!key && key !== "your_openweathermap_key_here";
  }

  async getWeather(city: string): Promise<WeatherData> {
    if (!this.isAvailable()) {
      throw new WeatherProviderError(this.name, "API key not configured");
    }

    try {
      const response = await axios.get(BASE_URL, {
        params: {
          q: city,
          appid: this.apiKey,
          units: "metric",
        },
        timeout: 8000,
      });

      const d = response.data;
      const weatherId: number = d.weather[0].id;
      const conditionCode = mapConditionCode(weatherId);

      return {
        city: d.name,
        country: d.sys.country,
        temperature: Math.round(d.main.temp),
        feelsLike: Math.round(d.main.feels_like),
        humidity: d.main.humidity,
        windSpeed: Math.round(d.wind.speed * 3.6), // m/s → km/h
        windDirection: d.wind.deg ?? 0,
        description: d.weather[0].description,
        conditionCode,
        visibility: Math.round((d.visibility ?? 0) / 1000), // m → km
        pressure: d.main.pressure,
        icon: CONDITION_ICONS[conditionCode],
        provider: this.name,
      };
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 404) {
          throw new CityNotFoundError(city);
        }
        throw new WeatherProviderError(
          this.name,
          err.response?.data?.message ?? err.message,
          err
        );
      }
      throw new WeatherProviderError(this.name, "Unknown error", err);
    }
  }
}
