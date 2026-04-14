import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wind, Droplets, Thermometer, CloudRain, Sun, Eye, History } from "lucide-react";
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
      className="w-full max-w-3xl mx-auto p-5 md:p-10 glass-card rounded-3xl text-white mb-8 relative group"
    >
      {onRefresh && (
        <button 
          onClick={onRefresh}
          className="absolute top-6 right-6 p-2 bg-white/5 hover:bg-white/10 rounded-full transition-all opacity-0 group-hover:opacity-100"
          title="Refresh weather"
        >
          <History size={16} className="text-white/40" />
        </button>
      )}
      <div className="flex flex-col lg:flex-row justify-between items-center gap-10">
        <div className="text-center lg:text-left space-y-2">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight">{data.location.name}</h2>
          <p className="text-white/40 text-sm md:text-base font-bold uppercase tracking-widest">{data.location.country}</p>
          <AnimatePresence mode="wait">
            <motion.div 
              key={unit + data.current.temp}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-7xl md:text-8xl font-thin tracking-tighter py-4"
            >
              {Math.round(convert(data.current.temp))}°
            </motion.div>
          </AnimatePresence>
          <p className="text-xl md:text-2xl text-white/80 font-medium">
            {getWeatherDescription(data.current.weatherCode)}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3 md:gap-6 w-full lg:w-auto">
          <div className="flex flex-col items-center md:items-start gap-2 bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="flex items-center gap-2 text-white/50">
              <Thermometer size={16} />
              <span className="text-[10px] uppercase tracking-wider">H / L</span>
            </div>
            <p className="font-medium">
              {Math.round(convert(data.daily.temperature_2m_max[0]))}° / {Math.round(convert(data.daily.temperature_2m_min[0]))}°
            </p>
          </div>
          <div className="flex flex-col items-center md:items-start gap-2 bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="flex items-center gap-2 text-white/50">
              <Wind size={16} />
              <span className="text-[10px] uppercase tracking-wider">Wind</span>
            </div>
            <p className="font-medium">{data.current.windSpeed} km/h</p>
          </div>
          <div className="flex flex-col items-center md:items-start gap-2 bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="flex items-center gap-2 text-white/50">
              <Droplets size={16} />
              <span className="text-[10px] uppercase tracking-wider">Humidity</span>
            </div>
            <p className="font-medium">{data.current.humidity}%</p>
          </div>
          <div className="flex flex-col items-center md:items-start gap-2 bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="flex items-center gap-2 text-white/50">
              <CloudRain size={16} />
              <span className="text-[10px] uppercase tracking-wider">Rain</span>
            </div>
            <p className="font-medium">{data.current.precipitation} mm</p>
          </div>
          <div className="flex flex-col items-center md:items-start gap-2 bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="flex items-center gap-2 text-white/50">
              <Sun size={16} />
              <span className="text-[10px] uppercase tracking-wider">UV Index</span>
            </div>
            <p className="font-medium">{data.current.uvIndex?.toFixed(1) || "N/A"}</p>
          </div>
          <div className="flex flex-col items-center md:items-start gap-2 bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="flex items-center gap-2 text-white/50">
              <Eye size={16} />
              <span className="text-[10px] uppercase tracking-wider">Visibility</span>
            </div>
            <p className="font-medium">{(data.current.visibility ? data.current.visibility / 1000 : 0).toFixed(1)} km</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
