import React from "react";
import { motion } from "motion/react";
import { Wind, Droplets, Thermometer, CloudRain } from "lucide-react";
import { WeatherData } from "../types/weather";
import { getWeatherDescription } from "../api/vayuBrain";

interface WeatherCardProps {
  data: WeatherData;
  unit: "C" | "F";
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ data, unit }) => {
  const convert = (temp: number) => (unit === "F" ? (temp * 9) / 5 + 32 : temp);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto p-6 md:p-8 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl text-white mb-8"
    >
      <div className="flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="text-center md:text-left">
          <h2 className="text-3xl md:text-4xl font-bold mb-1">{data.location.name}</h2>
          <p className="text-white/60 text-lg mb-4">{data.location.country}</p>
          <div className="text-6xl md:text-7xl font-light tracking-tighter">
            {Math.round(convert(data.current.temp))}°{unit}
          </div>
          <p className="text-lg md:text-xl text-white/80 mt-2">
            {getWeatherDescription(data.current.weatherCode)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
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
        </div>
      </div>
    </motion.div>
  );
};
