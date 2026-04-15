import React, { useState, useEffect } from "react";
import { Search, MapPin, Loader2, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SearchBarProps {
  onSearch: (city: string) => void;
  onLocate: () => void;
  isLocating: boolean;
  isLoading: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, onLocate, isLocating, isLoading }) => {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim());
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mb-12 flex flex-col sm:flex-row gap-4 relative z-20 px-4 sm:px-0">
      <form onSubmit={handleSubmit} className="relative flex-1 group">
        {/* Enhanced Glowing effect while typing/focused */}
        <AnimatePresence>
          {(isFocused || query.length > 0) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1.02 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute -inset-1 bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-pink-500/30 rounded-[2rem] -z-10 blur-xl transition-all duration-500"
            />
          )}
        </AnimatePresence>

        <div className="relative overflow-hidden rounded-[1.5rem] shadow-2xl">
          <input
            type="text"
            value={query}
            disabled={isLoading}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isLoading ? "VAYU Intelligence is thinking..." : "Search for a city..."}
            className="w-full px-8 py-5 bg-white/10 backdrop-blur-3xl border border-white/20 rounded-[1.5rem] text-white text-lg placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all disabled:opacity-50"
          />
          
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <AnimatePresence>
              {query && !isLoading && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  type="button"
                  onClick={() => setQuery("")}
                  className="p-2 text-white/30 hover:text-white transition-colors"
                >
                  <X size={18} />
                </motion.button>
              )}
            </AnimatePresence>
            
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-30 border border-white/10"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
            </button>
          </div>
          
          {/* Subtle animated border gradient */}
          <motion.div 
            animate={{ 
              backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] 
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent bg-[length:200%_auto]"
          />
        </div>
      </form>
      
      <button
        onClick={onLocate}
        disabled={isLocating || isLoading}
        className="px-8 py-5 bg-white/10 backdrop-blur-3xl border border-white/20 rounded-[1.5rem] text-white hover:bg-white/20 transition-all shadow-2xl flex items-center justify-center gap-3 disabled:opacity-50 relative group overflow-hidden active:scale-95"
        title="Use current location"
      >
        <motion.div
          animate={isLocating ? { rotate: 360, scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <MapPin size={22} className={isLocating ? "text-blue-400" : "text-white"} />
        </motion.div>
        <span className="font-bold text-sm uppercase tracking-widest sm:hidden lg:inline">Locate</span>
        
        {/* Hover glow for locate button */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      </button>
    </div>
  );
};
