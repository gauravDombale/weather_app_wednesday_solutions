import type { WeatherData } from "@/lib/weather/types";

interface WeatherDetailsProps {
  data: WeatherData;
}

interface DetailItem {
  icon: string;
  label: string;
  value: string;
}

function windDirectionLabel(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

export default function WeatherDetails({ data }: WeatherDetailsProps) {
  const details: DetailItem[] = [
    { icon: "💧", label: "Humidity", value: `${data.humidity}%` },
    { icon: "🌬️", label: "Wind", value: `${data.windSpeed} km/h ${windDirectionLabel(data.windDirection)}` },
    { icon: "👁️", label: "Visibility", value: `${data.visibility} km` },
    { icon: "🔵", label: "Pressure", value: `${data.pressure} hPa` },
  ];

  return (
    <div className="details-grid">
      {details.map((item) => (
        <div key={item.label} className="detail-item">
          <span className="detail-icon">{item.icon}</span>
          <span className="detail-label">{item.label}</span>
          <span className="detail-value">{item.value}</span>
        </div>
      ))}
    </div>
  );
}
