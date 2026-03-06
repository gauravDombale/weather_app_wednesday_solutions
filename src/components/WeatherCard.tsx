"use client";

import type { WeatherData } from "@/lib/weather/types";
import WeatherDetails from "./WeatherDetails";

interface WeatherCardProps {
  data: WeatherData;
}

export default function WeatherCard({ data }: WeatherCardProps) {
  const isHot = data.temperature >= 30;
  const isCold = data.temperature <= 5;

  const tempClass = isHot ? "temp-hot" : isCold ? "temp-cold" : "temp-moderate";

  return (
    <div className="weather-card">
      <div className="card-glow" />

      {/* Location */}
      <div className="weather-location">
        <div className="location-pin">📍</div>
        <div>
          <h2 className="city-name">{data.city}</h2>
          <span className="country-name">{data.country}</span>
        </div>
      </div>

      {/* Main display */}
      <div className="weather-main">
        <span className="weather-icon">{data.icon}</span>
        <div className="temp-block">
          <span className={`temperature ${tempClass}`}>{data.temperature}°</span>
          <span className="temp-unit">C</span>
        </div>
      </div>

      {/* Condition */}
      <p className="condition-text">{data.description}</p>
      <p className="feels-like">Feels like {data.feelsLike}°C</p>

      {/* Details grid */}
      <WeatherDetails data={data} />

      {/* Provider badge */}
      <div className="provider-badge">
        {data.cachedAt ? (
          <span title={`Fetched at ${new Date(data.cachedAt).toLocaleTimeString()}`}>
            ⚡ Cached · via {data.provider}
          </span>
        ) : (
          <span>🔌 Live · via {data.provider}</span>
        )}
      </div>
    </div>
  );
}
