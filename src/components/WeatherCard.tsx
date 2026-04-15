import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wind, Droplets, Thermometer, CloudRain, Sun, Eye, History, Compass, Gauge } from "lucide-react";
import { WeatherData } from "../types/weather";
import { getWeatherDescription } from "../api/vayuBrain";

interface WeatherCardProps {
  data: WeatherData;
  unit: "C" | "F";
  onRefresh?: () => void;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ data, unit, onRefresh }) => {
  const convert = (temp: number) => (unit === "F" ? (temp * 9) / 5 + 32 : temp);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-4xl mx-auto p-6 md:p-10 glass-card rounded-[2.5rem] text-white mb-8 relative group overflow-hidden"
    >
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
      
      {onRefresh && (
        <button 
          onClick={onRefresh}
          className="absolute top-6 right-6 p-3 bg-white/5 hover:bg-white/10 rounded-full transition-all opacity-0 group-hover:opacity-100 z-30"
          title="Refresh weather"
        >
          <History size={18} className="text-white/60" />
        </button>
      )}

      <div className="flex flex-col lg:flex-row justify-between items-center gap-8 md:gap-12 relative z-10">
        <div className="text-center lg:text-left space-y-3 w-full lg:w-auto">
          <div className="space-y-1">
            <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-none">{data.location.name}</h2>
            <p className="text-white/40 text-xs md:text-sm font-bold uppercase tracking-[0.3em]">{data.location.country}</p>
          </div>
          
          <div className="flex flex-col items-center lg:items-start">
            <AnimatePresence mode="wait">
              <motion.div 
                key={unit + data.current.temp}
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -10 }}
                transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                className="text-[clamp(5rem,15vw,9rem)] font-thin tracking-tighter leading-none py-4"
              >
                {Math.round(convert(data.current.temp))}°
              </motion.div>
            </AnimatePresence>
            
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <p className="text-2xl md:text-3xl text-white font-bold tracking-tight">
                {getWeatherDescription(data.current.weatherCode)}
              </p>
              {data.current.apparentTemp !== undefined && (
                <span className="px-3 py-1 bg-white/10 rounded-full text-xs md:text-sm text-white/60 font-black uppercase tracking-widest">
                  Feels {Math.round(convert(data.current.apparentTemp))}°
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4 w-full lg:max-w-md">
          {[
            { icon: <Thermometer size={14} />, label: "H / L", value: `${Math.round(convert(data.daily.temperature_2m_max[0]))}° / ${Math.round(convert(data.daily.temperature_2m_min[0]))}°` },
            { icon: <Wind size={14} />, label: "Wind", value: `${data.current.windSpeed} km/h` },
            { icon: <Droplets size={14} />, label: "Humidity", value: `${data.current.humidity}%` },
            { icon: <Sun size={14} />, label: "UV Index", value: data.current.uvIndex?.toFixed(1) || "N/A" },
            { icon: <Eye size={14} />, label: "Visibility", value: `${(data.current.visibility ? data.current.visibility / 1000 : 0).toFixed(1)} km` },
            { icon: <Gauge size={14} />, label: "Pressure", value: `${Math.round(data.current.pressure || 0)} hPa` },
          ].map((item, i) => (
            <motion.div 
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex flex-col items-center md:items-start gap-2 bg-white/5 p-4 rounded-3xl border border-white/10 hover:bg-white/10 transition-all hover:scale-[1.02] group"
            >
              <div className="flex items-center gap-2 text-white/40 group-hover:text-white/60 transition-colors">
                {item.icon}
                <span className="text-[9px] font-black uppercase tracking-widest">{item.label}</span>
              </div>
              <p className="text-sm md:text-base font-black tracking-tight">{item.value}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
