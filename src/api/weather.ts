import { GeocodingResult, WeatherData } from "../types/weather";

export async function getCityCoords(city: string): Promise<GeocodingResult | null> {
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );
    const data = await res.json();
    if (!data.results || data.results.length === 0) return null;
    return data.results[0];
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
}

export async function getCityName(lat: number, lon: number): Promise<{ name: string; country: string } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`
    );
    const data = await res.json();
    return {
      name: data.address.city || data.address.town || data.address.village || "Unknown Location",
      country: data.address.country || "",
    };
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    return null;
  }
}

export async function getWeather(lat: number, lon: number, locationName: string, country: string): Promise<WeatherData | null> {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation&hourly=temperature_2m,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
    );
    const data = await res.json();
    
    return {
      current: {
        temp: data.current.temperature_2m,
        windSpeed: data.current.wind_speed_10m,
        precipitation: data.current.precipitation,
        humidity: data.current.relative_humidity_2m,
        weatherCode: data.current.weather_code,
        time: data.current.time,
      },
      hourly: {
        time: data.hourly.time,
        temperature_2m: data.hourly.temperature_2m,
        precipitation_probability: data.hourly.precipitation_probability,
      },
      daily: {
        time: data.daily.time,
        temperature_2m_max: data.daily.temperature_2m_max,
        temperature_2m_min: data.daily.temperature_2m_min,
        weather_code: data.daily.weather_code,
      },
      location: {
        name: locationName,
        country: country,
        latitude: lat,
        longitude: lon,
      },
    };
  } catch (error) {
    console.error("Weather fetch error:", error);
    return null;
  }
}
