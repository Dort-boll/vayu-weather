/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CloudRain, Loader2, MapPin, History, X, Sun, Cloud, CloudLightning, Snowflake } from "lucide-react";
import { SearchBar } from "./components/SearchBar";
import { WeatherCard } from "./components/WeatherCard";
import { Forecast } from "./components/Forecast";
import { InsightPanel } from "./components/InsightPanel";
import { getCityCoords, getWeather, getCityName } from "./api/weather";
import { WeatherData } from "./types/weather";

// Weather Overlay Component for Rain/Snow/Lightning effects
const WeatherOverlay = ({ type, isThunderstorm }: { type: "rain" | "snow" | "none", isThunderstorm: boolean }) => {
  const drops = useMemo(() => {
    if (type === "none") return [];
    return Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      opacity: Math.random() * 0.4 + 0.1,
      duration: type === "rain" ? Math.random() * 0.8 + 0.4 : Math.random() * 4 + 3,
      delay: Math.random() * 5,
      drift: type === "rain" ? 1 : -1
    }));
  }, [type]);

  return (
    <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden">
      {/* Lightning Flash */}
      {isThunderstorm && (
        <motion.div
          animate={{ 
            opacity: [0, 0.8, 0, 0.5, 0],
          }}
          transition={{ 
            duration: 0.5, 
            repeat: Infinity, 
            repeatDelay: Math.random() * 10 + 5,
            ease: "easeInOut"
          }}
          className="absolute inset-0 bg-white z-50"
        />
      )}
      
      {drops.map((drop) => (
        <motion.div
          key={drop.id}
          initial={{ 
            top: -20, 
            left: `${drop.left}%`,
            opacity: 0
          }}
          animate={{ 
            top: "110%",
            left: `${drop.left + drop.drift}%`,
            opacity: drop.opacity
          }}
          transition={{ 
            duration: drop.duration,
            repeat: Infinity,
            ease: "linear",
            delay: drop.delay
          }}
          className={`absolute ${type === "rain" ? "w-[1.5px] h-8 bg-gradient-to-b from-blue-200/40 to-transparent" : "w-2 h-2 bg-white/60 rounded-full blur-[1px]"}`}
        />
      ))}
    </div>
  );
};

export default function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Load recent searches
  useEffect(() => {
    try {
      const saved = localStorage.getItem("vayu_recent");
      if (saved) setRecentSearches(JSON.parse(saved));
    } catch (e) {
      console.warn("Could not load recent searches from localStorage");
    }
  }, []);

  const saveRecent = useCallback((city: string) => {
    setRecentSearches(prev => {
      const filtered = prev.filter(c => c.toLowerCase() !== city.toLowerCase());
      const updated = [city, ...filtered].slice(0, 5);
      try {
        localStorage.setItem("vayu_recent", JSON.stringify(updated));
      } catch (e) {
        console.warn("Could not save recent searches to localStorage");
      }
      return updated;
    });
  }, []);

  const fetchWeather = async (city: string) => {
    if (!city.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const coords = await getCityCoords(city);
      if (!coords) {
        setError(`Could not find "${city}". Please check the spelling.`);
        setLoading(false);
        return;
      }
      const data = await getWeather(coords.latitude, coords.longitude, coords.name, coords.country);
      if (!data) {
        setError("Weather service is currently unavailable. Please try again later.");
      } else {
        setWeather(data);
        saveRecent(coords.name);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Connection error. Please check your internet and try again.");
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

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    };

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
          console.error("Location error:", err);
          setError("Error identifying your location. Please try searching manually.");
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        console.error("Geolocation error:", err);
        if (err.code === 1) {
          setError("Location access denied. Please enable location permissions.");
        } else if (err.code === 3) {
          setError("Location request timed out. Please try again.");
        } else {
          setError("Could not determine your location.");
        }
        setIsLocating(false);
      },
      options
    );
  };

  useEffect(() => {
    fetchWeather("London");
  }, []);

  // Dynamic background based on weather code and time
  const getBgImage = useCallback(() => {
    const hour = new Date().getHours();
    const isNight = hour >= 19 || hour <= 6;
    
    if (!weather) {
      return isNight 
        ? "https://images.unsplash.com/photo-1506318137071-a8e063b4bcc0?auto=format&fit=crop&w=1920&q=80"
        : "https://images.unsplash.com/photo-1601297183305-6df142704ea2?auto=format&fit=crop&w=1920&q=80";
    }

    const code = weather.current.weatherCode;
    
    // Clear sky
    if (code === 0) {
      return isNight
        ? "https://images.unsplash.com/photo-1506318137071-a8e063b4bcc0?auto=format&fit=crop&w=1920&q=80" // Starry Night
        : "https://images.unsplash.com/photo-1601297183305-6df142704ea2?auto=format&fit=crop&w=1920&q=80"; // Sunny Day
    }
    
    // Cloudy (Mainly clear, partly cloudy, overcast)
    if (code >= 1 && code <= 3) {
      return isNight
        ? "https://images.unsplash.com/photo-1501630834273-4b5607d52e58?auto=format&fit=crop&w=1920&q=80" // Cloudy Night
        : "https://images.unsplash.com/photo-1534088568595-a066f710b81f?auto=format&fit=crop&w=1920&q=80"; // Cloudy Day
    }
    
    // Fog
    if (code === 45 || code === 48) {
      return "https://images.unsplash.com/photo-1487621167305-5d248087c724?auto=format&fit=crop&w=1920&q=80"; // Foggy
    }
    
    // Drizzle / Rain
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
      return isNight
        ? "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1920&q=80" // Rainy Night
        : "https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=1920&q=80"; // Rainy Day
    }
    
    // Snow
    if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
      return isNight
        ? "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1920&q=80" // Snowy Night
        : "https://images.unsplash.com/photo-1483664852095-d6cc6870702d?auto=format&fit=crop&w=1920&q=80"; // Snowy Day
    }
    
    // Thunderstorm
    if (code >= 95) {
      return "https://images.unsplash.com/photo-1605727281914-50799961982c?auto=format&fit=crop&w=1920&q=80"; // Thunderstorm
    }
    
    return "https://images.unsplash.com/photo-1601297183305-6df142704ea2?auto=format&fit=crop&w=1920&q=80";
  }, [weather]);

  const getBgOverlay = useCallback(() => {
    const hour = new Date().getHours();
    const isNight = hour >= 19 || hour <= 6;
    
    if (!weather) return isNight ? "from-slate-950/80 to-blue-950/60" : "from-blue-600/20 to-purple-600/20";
    
    const code = weather.current.weatherCode;
    
    if (isNight) {
      if (code === 0) return "from-slate-950/70 to-blue-900/40"; // Clear Night
      if (code <= 3) return "from-slate-900/80 to-slate-950/60"; // Cloudy Night
      if (code >= 45 && code <= 48) return "from-slate-950/90 to-slate-900/70"; // Fog
      if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "from-blue-950/80 to-slate-950/80"; // Rain
      if (code >= 71 && code <= 86) return "from-slate-900/60 to-blue-950/40"; // Snow
      if (code >= 95) return "from-purple-950/70 to-slate-950/90"; // Thunderstorm
      return "from-slate-950/80 to-blue-950/60";
    }

    if (code === 0) return "from-orange-500/20 to-blue-400/10"; // Clear
    if (code <= 3) return "from-blue-400/20 to-slate-500/20"; // Cloudy
    if (code >= 45 && code <= 48) return "from-slate-700/40 to-slate-900/40"; // Fog
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "from-slate-900/60 to-blue-900/40"; // Rain
    if (code >= 71 && code <= 86) return "from-blue-100/20 to-slate-400/20"; // Snow
    if (code >= 95) return "from-purple-900/40 to-slate-900/60"; // Thunderstorm
    return "from-blue-600/20 to-purple-600/20";
  }, [weather]);

  const getWeatherType = () => {
    if (!weather) return "none";
    const code = weather.current.weatherCode;
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
    if (code >= 71 && code <= 86) return "snow";
    return "none";
  };

  const getWeatherIcon = () => {
    if (!weather) return <CloudRain size={24} />;
    const code = weather.current.weatherCode;
    if (code === 0) return <Sun className="text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.4)]" size={24} />;
    if (code >= 1 && code <= 3) return <Cloud className="text-blue-200 drop-shadow-[0_0_8px_rgba(191,219,254,0.4)]" size={24} />;
    if (code === 45 || code === 48) return <div className="relative"><Cloud className="text-slate-400" size={24} /><div className="absolute inset-0 bg-white/20 blur-sm" /></div>;
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return <CloudRain className="text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.4)]" size={24} />;
    if (code >= 71 && code <= 86) return <Snowflake className="text-blue-100 drop-shadow-[0_0_8px_rgba(219,234,254,0.4)]" size={24} />;
    if (code >= 95) return <CloudLightning className="text-purple-400 animate-pulse" size={24} />;
    return <CloudRain size={24} />;
  };

  const isThunderstorm = () => {
    if (!weather) return false;
    return weather.current.weatherCode >= 95;
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white selection:bg-white/20 overflow-x-hidden font-sans">
      {/* Dynamic Background Image */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={`${getBgImage()}-${weather?.location.name || 'initial'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
            className="absolute inset-0"
          >
            <div 
              className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-110"
              style={{ 
                backgroundImage: `url(${getBgImage()})`,
                filter: 'brightness(0.3) contrast(1.1) saturate(1.2)'
              }}
            />
            <div className={`absolute inset-0 bg-gradient-to-br ${getBgOverlay()} backdrop-blur-[4px]`} />
          </motion.div>
        </AnimatePresence>
        
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
            x: [0, 50, 0],
            y: [0, 30, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-10%] left-[-10%] w-[70%] h-[70%] bg-blue-500/10 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.1, 0.2, 0.1],
            x: [0, -50, 0],
            y: [0, -30, 0]
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-10%] right-[-10%] w-[70%] h-[70%] bg-purple-500/10 rounded-full blur-[120px]" 
        />
      </div>

      {/* Weather Effects Overlay */}
      <WeatherOverlay type={getWeatherType() as any} isThunderstorm={isThunderstorm()} />

      <main className="relative z-20 container mx-auto px-4 py-6 md:py-12 flex flex-col items-center min-h-screen max-w-6xl">
        {/* Header */}
        <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-6 mb-8 md:mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <div className="p-4 bg-white/10 backdrop-blur-3xl rounded-3xl border border-white/20 shadow-2xl">
              {getWeatherIcon()}
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter leading-none mb-1 drop-shadow-2xl">VAYU</h1>
              <div className="flex items-center gap-2">
                <p className="text-[10px] text-white/40 font-bold tracking-[0.3em] uppercase">Weather Intelligence</p>
                {weather && (
                  <motion.span 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-[8px] px-1.5 py-0.5 bg-green-500/20 text-green-400 rounded-full font-bold uppercase tracking-tighter border border-green-500/20"
                  >
                    Live
                  </motion.span>
                )}
              </div>
            </div>
          </motion.div>

          <div className="flex flex-col items-center sm:items-end gap-2">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex bg-white/10 backdrop-blur-3xl rounded-2xl border border-white/10 p-1.5"
            >
              <button
                onClick={() => setUnit("C")}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${unit === "C" ? "bg-white text-slate-900 shadow-xl scale-105" : "text-white/60 hover:text-white hover:bg-white/5"}`}
              >
                °C
              </button>
              <button
                onClick={() => setUnit("F")}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${unit === "F" ? "bg-white text-slate-900 shadow-xl scale-105" : "text-white/60 hover:text-white hover:bg-white/5"}`}
              >
                °F
              </button>
            </motion.div>
            {weather && (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[10px] text-white/20 font-bold uppercase tracking-widest"
              >
                Sync: {new Date(weather.current.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </motion.p>
            )}
          </div>
        </div>

        <SearchBar onSearch={fetchWeather} onLocate={handleLocate} isLocating={isLocating} isLoading={loading} />

        {/* Recent Searches */}
        {recentSearches.length > 0 && !loading && !weather && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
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
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm transition-all flex items-center gap-2 backdrop-blur-md"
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
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center justify-center gap-10 py-32 w-full"
            >
              <div className="relative">
                <motion.div
                  animate={{ 
                    scale: [1, 1.4, 1],
                    opacity: [0.2, 0.4, 0.2]
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 bg-blue-400/20 rounded-full blur-3xl"
                />
                <Loader2 className="animate-spin text-white/40 relative z-10" size={80} strokeWidth={1} />
              </div>
              <div className="text-center space-y-3">
                <p className="text-3xl font-black tracking-tighter text-white/90">VAYU Intelligence</p>
                <p className="text-white/30 font-bold uppercase tracking-[0.3em] text-[10px] animate-pulse">Synchronizing Atmospheric Data</p>
              </div>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-red-500/10 backdrop-blur-3xl border border-red-500/20 p-8 rounded-[2rem] text-red-400 font-bold flex items-center gap-4 shadow-2xl"
            >
              <div className="p-3 bg-red-500/20 rounded-2xl">
                <MapPin size={24} />
              </div>
              <div className="space-y-1">
                <p className="text-lg tracking-tight">System Notice</p>
                <p className="text-sm text-red-400/60">{error}</p>
              </div>
            </motion.div>
          ) : weather ? (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="w-full space-y-12"
            >
              <WeatherCard 
                data={weather} 
                unit={unit} 
                onRefresh={() => fetchWeather(weather.location.name)} 
              />
              <InsightPanel data={weather} />
              <Forecast data={weather} unit={unit} />
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Footer */}
        <footer className="mt-auto pt-20 pb-8 text-white/20 text-xs font-medium flex flex-col items-center gap-2">
          <div className="flex items-center gap-4">
            <span>VAYU AGI v2.5</span>
            <span className="w-1 h-1 bg-white/20 rounded-full" />
            <span>Open-Meteo Data</span>
          </div>
          <p>© {new Date().getFullYear()} Designed for Precision</p>
        </footer>
      </main>
    </div>
  );
}
