import type { WeatherProvider, WeatherData } from "./types";
import { WeatherProviderError, AllProvidersFailedError, CityNotFoundError } from "./types";
import { OpenWeatherMapProvider } from "./providers/openweather";
import { WeatherApiProvider } from "./providers/weatherapi";
import { OpenMeteoProvider } from "./providers/openmeteo";

/**
 * WeatherProviderManager
 *
 * Orchestrates multiple weather providers with ordered fallback logic.
 * Providers are tried in order; if one fails, the next is attempted.
 * If a provider throws CityNotFoundError, we still try the next provider
 * as it may resolve the city differently (e.g., different geocoding).
 * Only throws AllProvidersFailedError if ALL providers fail.
 */
export class WeatherProviderManager {
  private providers: WeatherProvider[];

  constructor(providers?: WeatherProvider[]) {
    this.providers = providers ?? [
      new OpenWeatherMapProvider(),
      new WeatherApiProvider(),
      new OpenMeteoProvider(), // Always available — no key needed
    ];
  }

  async getWeather(city: string): Promise<WeatherData> {
    const errors: WeatherProviderError[] = [];

    for (const provider of this.providers) {
      if (!provider.isAvailable()) {
        console.warn(`[WeatherProviderManager] Skipping "${provider.name}" — not available`);
        continue;
      }

      try {
        console.log(`[WeatherProviderManager] Trying provider: ${provider.name}`);
        const data = await provider.getWeather(city);
        console.log(`[WeatherProviderManager] Success from: ${provider.name}`);
        return data;
      } catch (err) {
        const providerError =
          err instanceof WeatherProviderError
            ? err
            : new WeatherProviderError(provider.name, String(err), err);

        console.error(`[WeatherProviderManager] Provider "${provider.name}" failed:`, providerError.message);
        errors.push(providerError);

        // If city is not found, propagate immediately without trying other providers
        if (err instanceof CityNotFoundError) {
          throw err;
        }
      }
    }

    throw new AllProvidersFailedError(errors);
  }
}

// Singleton instance — shared across all API requests
export const weatherProviderManager = new WeatherProviderManager();
