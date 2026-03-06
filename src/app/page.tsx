"use client";

import { useState, useCallback } from "react";
import type { WeatherData } from "@/lib/weather/types";
import SearchBar from "@/components/SearchBar";
import WeatherCard from "@/components/WeatherCard";
import ErrorState from "@/components/ErrorState";
import LoadingState from "@/components/LoadingState";

const POPULAR_CITIES = ["Mumbai", "London", "New York", "Tokyo", "Paris", "Dubai"];

export default function HomePage() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = useCallback(async (city: string) => {
    setIsLoading(true);
    setError(null);
    setWeatherData(null);

    try {
      const response = await fetch(
        `/api/weather?city=${encodeURIComponent(city)}`
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Failed to fetch weather data.");
      } else {
        setWeatherData(data as WeatherData);
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <main className="page-container">
      {/* Header */}
      <header className="header">
        <div className="header-badge">
          <span className="header-pulse" />
          Live Weather · Multi-Provider
        </div>
        <h1>WeatherNow</h1>
        <p className="header-sub">
          Real-time conditions for any city in the world
        </p>
      </header>

      {/* Search */}
      <SearchBar onSearch={fetchWeather} isLoading={isLoading} />

      {/* States */}
      {isLoading && <LoadingState />}
      {error && !isLoading && <ErrorState message={error} />}
      {weatherData && !isLoading && <WeatherCard data={weatherData} />}

      {/* Empty state — show only when nothing has been searched */}
      {!weatherData && !isLoading && !error && (
        <div className="empty-state">
          <span className="empty-globe">🌍</span>
          <p>Search for a city to see live weather data</p>
          <div className="empty-hints">
            {POPULAR_CITIES.map((city) => (
              <button
                key={city}
                className="hint-chip"
                onClick={() => fetchWeather(city)}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
