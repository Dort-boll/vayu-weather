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
    <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 mb-8">
      {/* Hourly Forecast */}
      <motion.div
        key={`hourly-${data.location.name}-${data.current.time}`}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="glass-card rounded-3xl p-5 md:p-8 text-white"
      >
        <h3 className="text-sm font-bold uppercase tracking-widest text-white/40 mb-6 px-2">Hourly Forecast</h3>
        <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
          {data.hourly.time.slice(0, 24).map((time, i) => (
            <div key={time} className="flex-shrink-0 flex flex-col items-center gap-3 bg-white/5 p-4 rounded-2xl border border-white/10 min-w-[90px] hover:bg-white/10 transition-colors">
              <p className="text-[10px] font-bold text-white/30 uppercase">
                {new Date(time).getHours()}:00
              </p>
              <p className="text-xl font-bold">
                {Math.round(convert(data.hourly.temperature_2m[i]))}°
              </p>
              <p className="text-[10px] text-blue-400 font-bold">
                {data.hourly.precipitation_probability[i]}% 🌧️
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Weekly Forecast */}
      <motion.div
        key={`daily-${data.location.name}-${data.current.time}`}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="glass-card rounded-3xl p-5 md:p-8 text-white"
      >
        <h3 className="text-sm font-bold uppercase tracking-widest text-white/40 mb-6 px-2">7-Day Forecast</h3>
        <div className="space-y-3">
          {data.daily.time.map((time, i) => (
            <div key={time} className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
              <p className="w-20 font-bold text-sm">
                {i === 0 ? "Today" : new Date(time).toLocaleDateString('en-US', { weekday: 'short' })}
              </p>
              <p className="flex-1 text-xs md:text-sm text-white/60 text-center px-2 font-medium">
                {getWeatherDescription(data.daily.weather_code[i])}
                {data.daily.uv_index_max && (
                  <span className="block text-[10px] text-orange-400">UV: {data.daily.uv_index_max[i].toFixed(1)}</span>
                )}
              </p>
              <div className="w-24 text-right flex justify-end gap-3">
                <span className="font-bold">{Math.round(convert(data.daily.temperature_2m_max[i]))}°</span>
                <span className="text-white/30 font-bold">{Math.round(convert(data.daily.temperature_2m_min[i]))}°</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
