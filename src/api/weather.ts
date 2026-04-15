import { GeocodingResult, WeatherData } from "../types/weather";

async function fetchWithTimeout(url: string, options: any = {}, timeout = 8000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}

export async function getCityCoords(city: string): Promise<GeocodingResult | null> {
  try {
    const res = await fetchWithTimeout(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );
    if (!res.ok) throw new Error(`Geocoding API error: ${res.status}`);
    let data;
    try {
      data = await res.json();
    } catch (e) {
      throw new Error("Invalid response from Geocoding service.");
    }
    if (!data.results || data.results.length === 0) return null;
    return data.results[0];
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
}

export async function getCityName(lat: number, lon: number): Promise<{ name: string; country: string } | null> {
  try {
    // Using Open-Meteo's geocoding or a more reliable reverse geocoding if possible.
    // Nominatim can be flaky without proper headers.
    const res = await fetchWithTimeout(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en&email=onesimus.bhatia30@gmail.com`,
      {
        headers: {
          'Accept-Language': 'en'
        }
      }
    );
    if (!res.ok) throw new Error(`Reverse geocoding error: ${res.status}`);
    let data;
    try {
      data = await res.json();
    } catch (e) {
      throw new Error("Invalid response from Location service.");
    }
    if (!data.address) return null;
    return {
      name: data.address.city || data.address.town || data.address.village || data.address.suburb || "Unknown Location",
      country: data.address.country || "",
    };
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    return null;
  }
}

export async function getWeather(lat: number, lon: number, locationName: string, country: string): Promise<WeatherData | null> {
  try {
    const res = await fetchWithTimeout(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl,precipitation,visibility&hourly=temperature_2m,precipitation_probability,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,uv_index_max&timezone=auto`
    );
    if (!res.ok) throw new Error(`Weather API error: ${res.status}`);
    let data;
    try {
      data = await res.json();
    } catch (e) {
      throw new Error("Invalid response from Weather service.");
    }
    
    return {
      current: {
        temp: data.current.temperature_2m,
        apparentTemp: data.current.apparent_temperature,
        windSpeed: data.current.wind_speed_10m,
        windDirection: data.current.wind_direction_10m,
        pressure: data.current.pressure_msl,
        precipitation: data.current.precipitation,
        humidity: data.current.relative_humidity_2m,
        weatherCode: data.current.weather_code,
        time: data.current.time,
        visibility: data.current.visibility,
        uvIndex: data.hourly.uv_index[0],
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
        apparent_temperature_max: data.daily.apparent_temperature_max,
        apparent_temperature_min: data.daily.apparent_temperature_min,
        weather_code: data.daily.weather_code,
        uv_index_max: data.daily.uv_index_max,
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
