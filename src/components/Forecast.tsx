import React from "react";
import { motion } from "motion/react";
import { WeatherData } from "../types/weather";
import { getWeatherDescription } from "../api/vayuBrain";

interface ForecastProps {
  data: WeatherData;
  unit: "C" | "F";
}

export const Forecast: React.FC<ForecastProps> = ({ data, unit }) => {
  const convert = (temp: number) => (unit === "F" ? (temp * 9) / 5 + 32 : temp);

  return (
    <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
      {/* Hourly Forecast */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-6 shadow-2xl text-white"
      >
        <h3 className="text-xl font-semibold mb-6 px-2">Hourly Forecast</h3>
        <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
          {data.hourly.time.slice(0, 24).map((time, i) => (
            <div key={time} className="flex-shrink-0 flex flex-col items-center gap-2 bg-white/5 p-4 rounded-2xl border border-white/10 min-w-[80px]">
              <p className="text-xs text-white/50">
                {new Date(time).getHours()}:00
              </p>
              <p className="text-lg font-medium">
                {Math.round(convert(data.hourly.temperature_2m[i]))}°
              </p>
              <p className="text-[10px] text-white/40">
                {data.hourly.precipitation_probability[i]}% 🌧️
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Weekly Forecast */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-6 shadow-2xl text-white"
      >
        <h3 className="text-xl font-semibold mb-6 px-2">7-Day Forecast</h3>
        <div className="space-y-4">
          {data.daily.time.map((time, i) => (
            <div key={time} className="flex items-center justify-between bg-white/5 p-3 rounded-2xl border border-white/10">
              <p className="w-20 font-medium">
                {i === 0 ? "Today" : new Date(time).toLocaleDateString('en-US', { weekday: 'short' })}
              </p>
              <p className="flex-1 text-sm text-white/60 text-center px-2">
                {getWeatherDescription(data.daily.weather_code[i])}
              </p>
              <div className="w-24 text-right">
                <span className="font-bold">{Math.round(convert(data.daily.temperature_2m_max[i]))}°</span>
                <span className="text-white/40 ml-2">{Math.round(convert(data.daily.temperature_2m_min[i]))}°</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
