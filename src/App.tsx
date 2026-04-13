/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CloudRain, Loader2, MapPin, History, X } from "lucide-react";
import { SearchBar } from "./components/SearchBar";
import { WeatherCard } from "./components/WeatherCard";
import { Forecast } from "./components/Forecast";
import { InsightPanel } from "./components/InsightPanel";
import { getCityCoords, getWeather, getCityName } from "./api/weather";
import { WeatherData } from "./types/weather";

export default function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Load recent searches
  useEffect(() => {
    const saved = localStorage.getItem("vayu_recent");
    if (saved) setRecentSearches(JSON.parse(saved));
  }, []);

  const saveRecent = useCallback((city: string) => {
    setRecentSearches(prev => {
      const filtered = prev.filter(c => c.toLowerCase() !== city.toLowerCase());
      const updated = [city, ...filtered].slice(0, 5);
      localStorage.setItem("vayu_recent", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const fetchWeather = async (city: string) => {
    setLoading(true);
    setError(null);
    try {
      const coords = await getCityCoords(city);
      if (!coords) {
        setError("City not found. Please try another name.");
        setLoading(false);
        return;
      }
      const data = await getWeather(coords.latitude, coords.longitude, coords.name, coords.country);
      if (!data) {
        setError("Failed to fetch weather data.");
      } else {
        setWeather(data);
        saveRecent(coords.name);
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleLocate = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const locationInfo = await getCityName(latitude, longitude);
          const data = await getWeather(
            latitude,
            longitude,
            locationInfo?.name || "Current Location",
            locationInfo?.country || ""
          );
          if (data) {
            setWeather(data);
            if (locationInfo) saveRecent(locationInfo.name);
          } else {
            setError("Failed to fetch weather for your location.");
          }
        } catch (err) {
          setError("Error identifying your location.");
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setError("Location access denied.");
        setIsLocating(false);
      }
    );
  };

  useEffect(() => {
    fetchWeather("London");
  }, []);

  // Dynamic background based on weather code
  const getBgColor = () => {
    if (!weather) return "from-blue-600/20 to-purple-600/20";
    const code = weather.current.weatherCode;
    if (code === 0) return "from-orange-500/20 to-blue-400/20"; // Clear
    if (code <= 3) return "from-blue-400/20 to-slate-500/20"; // Cloudy
    if (code >= 51 && code <= 67) return "from-slate-700/30 to-blue-900/30"; // Rain
    if (code >= 71 && code <= 86) return "from-blue-100/20 to-slate-400/20"; // Snow
    return "from-blue-600/20 to-purple-600/20";
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white selection:bg-white/20 overflow-x-hidden font-sans">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 transition-colors duration-1000">
        <div className={`absolute inset-0 bg-gradient-to-br ${getBgColor()} transition-all duration-1000`} />
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.15, 0.1]
          }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-500/10 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.1, 0.15, 0.1]
          }}
          transition={{ duration: 12, repeat: Infinity }}
          className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-500/10 rounded-full blur-[120px]" 
        />
      </div>

      <main className="relative z-10 container mx-auto px-4 py-8 md:py-12 flex flex-col items-center">
        {/* Header */}
        <div className="w-full flex justify-between items-start mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="p-2 md:p-3 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl">
              <CloudRain className="text-blue-400" size={24} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tighter">VAYU</h1>
              <p className="text-[10px] text-white/40 font-bold tracking-[0.2em] uppercase">Weather</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex bg-white/10 backdrop-blur-xl rounded-xl border border-white/10 p-1"
          >
            <button
              onClick={() => setUnit("C")}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${unit === "C" ? "bg-white text-slate-900 shadow-lg" : "text-white/60 hover:text-white"}`}
            >
              °C
            </button>
            <button
              onClick={() => setUnit("F")}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${unit === "F" ? "bg-white text-slate-900 shadow-lg" : "text-white/60 hover:text-white"}`}
            >
              °F
            </button>
          </motion.div>
        </div>

        <SearchBar onSearch={fetchWeather} onLocate={handleLocate} isLocating={isLocating} />

        {/* Recent Searches */}
        {recentSearches.length > 0 && !loading && !weather && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full max-w-md mb-12"
          >
            <div className="flex items-center gap-2 text-white/40 mb-4 px-2">
              <History size={14} />
              <span className="text-xs font-bold uppercase tracking-wider">Recent Searches</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map(city => (
                <button
                  key={city}
                  onClick={() => fetchWeather(city)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm transition-all flex items-center gap-2"
                >
                  {city}
                </button>
              ))}
              <button
                onClick={() => {
                  setRecentSearches([]);
                  localStorage.removeItem("vayu_recent");
                }}
                className="p-2 text-white/20 hover:text-red-400 transition-colors"
                title="Clear history"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 py-20"
            >
              <Loader2 className="animate-spin text-white/40" size={48} />
              <p className="text-white/40 font-medium">Analyzing atmospheric data...</p>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-500/10 backdrop-blur-xl border border-red-500/20 p-6 rounded-3xl text-red-400 font-medium flex items-center gap-3"
            >
              <MapPin size={20} />
              {error}
            </motion.div>
          ) : weather ? (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full"
            >
              <WeatherCard data={weather} unit={unit} />
              <InsightPanel data={weather} />
              <Forecast data={weather} unit={unit} />
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Footer */}
        <footer className="mt-auto pt-20 pb-8 text-white/20 text-xs font-medium flex flex-col items-center gap-2">
          <div className="flex items-center gap-4">
            <span>VAYU AGI v2.0</span>
            <span className="w-1 h-1 bg-white/20 rounded-full" />
            <span>Open-Meteo Data</span>
          </div>
          <p>© {new Date().getFullYear()} Designed for Precision</p>
        </footer>
      </main>
    </div>
  );
}

