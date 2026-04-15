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
    <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
      {/* Hourly Forecast */}
      <motion.div
        key={`hourly-${data.location.name}-${data.current.time}`}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="glass-card rounded-[2.5rem] p-8 text-white relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xs font-black tracking-[0.4em] text-white/40 uppercase">24-Hour Forecast</h3>
          <div className="flex items-center gap-2 text-[10px] font-bold text-white/20 uppercase tracking-widest">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
            <span>Real-time Stream</span>
          </div>
        </div>
        
        <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide -mx-2 px-2 snap-x snap-proximity">
          {data.hourly.time.slice(0, 24).map((time, i) => (
            <div key={time} className="flex-shrink-0 flex flex-col items-center gap-4 bg-white/5 p-5 rounded-3xl border border-white/10 min-w-[110px] hover:bg-white/10 transition-all hover:scale-105 group snap-center">
              <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">
                {new Date(time).getHours()}:00
              </p>
              <div className="flex flex-col items-center">
                <p className="text-2xl font-black tracking-tighter">
                  {Math.round(convert(data.hourly.temperature_2m[i]))}°
                </p>
                <p className="text-[10px] text-white/40 font-bold">
                  {data.hourly.precipitation_probability[i]}% <span className="text-blue-400">🌧️</span>
                </p>
              </div>
              <div className="w-full h-[1px] bg-white/5" />
              <p className="text-[9px] font-bold text-white/20 uppercase tracking-tighter text-center">
                {getWeatherDescription(data.daily.weather_code[i])}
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
        className="glass-card rounded-[2.5rem] p-8 text-white relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xs font-black tracking-[0.4em] text-white/40 uppercase">7-Day Outlook</h3>
          <div className="flex items-center gap-2 text-[10px] font-bold text-white/20 uppercase tracking-widest">
            <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
            <span>Predictive Model</span>
          </div>
        </div>

        <div className="space-y-4">
          {data.daily.time.map((time, i) => (
            <motion.div 
              key={time}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between p-4 bg-white/5 rounded-[1.5rem] border border-white/10 hover:bg-white/10 transition-all group"
            >
              <p className="w-20 font-black text-xs uppercase tracking-widest text-white/60">
                {i === 0 ? "Today" : new Date(time).toLocaleDateString("en-US", { weekday: "short" })}
              </p>
              <p className="flex-1 text-xs md:text-sm text-white/80 text-center px-2 font-bold tracking-tight">
                {getWeatherDescription(data.daily.weather_code[i])}
                {data.daily.uv_index_max && (
                  <span className="inline-block ml-2 px-1.5 py-0.5 bg-orange-500/10 text-orange-400 text-[8px] rounded-md font-black uppercase tracking-tighter">UV {data.daily.uv_index_max[i].toFixed(0)}</span>
                )}
              </p>
              <div className="w-32 text-right flex flex-col items-end">
                <div className="flex justify-end gap-3">
                  <span className="font-black text-base">{Math.round(convert(data.daily.temperature_2m_max[i]))}°</span>
                  <span className="text-white/20 font-black text-base">{Math.round(convert(data.daily.temperature_2m_min[i]))}°</span>
                </div>
                {data.daily.apparent_temperature_max && (
                  <span className="text-[8px] text-white/10 font-black uppercase tracking-[0.2em]">
                    Feels {Math.round(convert(data.daily.apparent_temperature_max[i]))}°
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
