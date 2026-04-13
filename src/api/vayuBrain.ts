import { WeatherData } from "../types/weather";

export function getVayuInsight(data: WeatherData): string {
  const temp = data.current.temp;
  const rain = data.hourly.precipitation_probability[0];
  const wind = data.current.windSpeed;

  if (rain > 70) return "🌧️ VAYU AGI predicts heavy rain. Don't forget your umbrella and stay dry!";
  if (temp > 35) return "🔥 Extreme heat detected. VAYU AGI suggests staying hydrated and avoiding direct sunlight.";
  if (temp < 10) return "🧥 It's quite chilly. VAYU AGI recommends a warm coat for your outdoor ventures.";
  if (wind > 40) return "💨 High winds ahead. VAYU AGI advises caution if you're heading out.";
  if (rain > 20 && rain <= 70) return "🌦️ Light showers possible. VAYU AGI suggests keeping a light jacket handy.";
  
  return "🌤️ Weather is stable. VAYU AGI confirms it's a great day for outdoor activities!";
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
