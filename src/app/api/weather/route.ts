import { NextResponse } from "next/server";
import { weatherProviderManager } from "@/lib/weather/providerManager";
import { weatherCache } from "@/lib/weather/cache";
import { AllProvidersFailedError, CityNotFoundError } from "@/lib/weather/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim();

  if (!city) {
    return NextResponse.json(
      { error: "Missing required query parameter: city" },
      { status: 400 }
    );
  }

  const cacheKey = city.toLowerCase();

  // Check in-memory cache first
  const cached = weatherCache.get(cacheKey);
  if (cached) {
    console.log(`[/api/weather] Cache HIT for "${city}"`);
    return NextResponse.json(
      { ...cached, cachedAt: weatherCache.getMetadata(cacheKey)?.createdAt },
      {
        status: 200,
        headers: {
          "X-Cache": "HIT",
          "X-Provider": cached.provider,
        },
      }
    );
  }

  console.log(`[/api/weather] Cache MISS for "${city}" — fetching from provider`);

  try {
    const weatherData = await weatherProviderManager.getWeather(city);

    // Store in cache (TTL: 5 minutes)
    weatherCache.set(cacheKey, weatherData);

    // Prune stale entries occasionally (1-in-20 chance per request)
    if (Math.random() < 0.05) {
      const pruned = weatherCache.prune();
      if (pruned > 0) {
        console.log(`[/api/weather] Pruned ${pruned} stale cache entries`);
      }
    }

    return NextResponse.json(weatherData, {
      status: 200,
      headers: {
        "X-Cache": "MISS",
        "X-Provider": weatherData.provider,
      },
    });
  } catch (err) {
    if (err instanceof CityNotFoundError) {
      return NextResponse.json(
        { error: `City not found: "${city}". Please check the spelling and try again.` },
        { status: 404 }
      );
    }

    if (err instanceof AllProvidersFailedError) {
      console.error("[/api/weather] All providers failed:", err.message);
      return NextResponse.json(
        {
          error: "All weather providers are currently unavailable. Please try again later.",
          details: err.errors.map((e) => e.message),
        },
        { status: 503 }
      );
    }

    console.error("[/api/weather] Unexpected error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
