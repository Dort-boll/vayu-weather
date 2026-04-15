import { WeatherData } from "../types/weather";

export function getVayuInsight(data: WeatherData): string {
  const temp = data.current.temp;
  const rainProb = data.hourly.precipitation_probability[0];
  const wind = data.current.windSpeed;
  const humidity = data.current.humidity;
  const uv = data.current.uvIndex || 0;
  const visibility = data.current.visibility || 10000;
  const isNight = new Date().getHours() > 18 || new Date().getHours() < 6;

  // Advanced logic for "Powerful" insights
  if (data.current.weatherCode >= 95) return "⚡ VAYU AGI Alert: Severe thunderstorm detected. Unplug sensitive electronics and stay indoors.";
  if (uv > 8) return "☀️ VAYU AGI Warning: Very high UV levels. Seek shade and apply high-SPF sunscreen immediately.";
  if (visibility < 1000) return "🌫️ VAYU AGI Caution: Extremely low visibility. Exercise extreme caution while driving or navigating.";
  if (rainProb > 80) return "🌧️ VAYU AGI Analysis: High probability of sustained rainfall. Waterproof gear is essential today.";
  if (temp > 38) return "🥵 VAYU AGI Warning: Dangerous heat levels. Minimize outdoor exposure and prioritize hydration.";
  if (temp < 0) return "❄️ VAYU AGI Notice: Sub-zero temperatures. Risk of frostbite; dress in multiple thermal layers.";
  if (wind > 50) return "🌪️ VAYU AGI Caution: Gale-force winds. Secure loose outdoor items and avoid high-profile vehicles.";
  if (humidity > 90 && temp > 25) return "🌡️ VAYU AGI Report: High humidity making it feel much warmer. Wear breathable fabrics.";
  if (uv > 5 && uv <= 8) return "🧴 VAYU AGI Suggestion: Moderate to high UV levels. Sun protection is recommended during peak hours.";
  if (isNight && temp < 15) return "🌙 VAYU AGI Evening Update: Clear but cooling rapidly. A light jacket is recommended for night walks.";
  if (rainProb > 30 && rainProb <= 80) return "🌦️ VAYU AGI Forecast: Intermittent showers expected. Keep an umbrella within reach.";
  
  return "🌤️ VAYU AGI Status: Atmospheric conditions are optimal. Enjoy the pleasant weather!";
}

export function getWeatherDescription(code: number): string {
  const descriptions: { [key: number]: string } = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    95: "Thunderstorm",
  };
  return descriptions[code] || "Unknown";
}
