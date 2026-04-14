import React, { useState } from "react";
import { Search, MapPin, Loader2 } from "lucide-react";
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
    <div className="w-full max-w-md mx-auto mb-8 flex flex-col sm:flex-row gap-3 relative z-20 px-4 sm:px-0">
      <form onSubmit={handleSubmit} className="relative flex-1 group">
        {/* Enhanced Glowing effect while typing/focused */}
        <AnimatePresence>
          {(isFocused || query.length > 0) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, filter: "blur(20px)" }}
              animate={{ opacity: 1, scale: 1.05, filter: "blur(25px)" }}
              exit={{ opacity: 0, scale: 0.95, filter: "blur(20px)" }}
              className="absolute -inset-2 bg-gradient-to-r from-blue-400/50 via-purple-500/50 to-pink-500/50 rounded-3xl -z-10 transition-all duration-700"
            />
          )}
        </AnimatePresence>

        <div className="relative overflow-hidden rounded-2xl">
          <input
            type="text"
            value={query}
            disabled={isLoading}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isLoading ? "VAYU is thinking..." : "Search city..."}
            className="w-full px-6 py-4 bg-white/10 backdrop-blur-3xl border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/40 transition-all shadow-[0_0_30px_rgba(255,255,255,0.05)] disabled:opacity-50"
          />
          
          {/* Subtle animated border gradient */}
          <motion.div 
            animate={{ 
              backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] 
            }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-white/40 to-transparent bg-[length:200%_auto]"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-white/70 hover:text-white transition-all hover:scale-110 active:scale-95 disabled:opacity-30"
        >
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
        </button>
      </form>
      
      <button
        onClick={onLocate}
        disabled={isLocating || isLoading}
        className="px-6 py-4 bg-white/10 backdrop-blur-3xl border border-white/20 rounded-2xl text-white hover:bg-white/20 transition-all shadow-2xl flex items-center justify-center gap-2 disabled:opacity-50 relative group overflow-hidden active:scale-95"
        title="Use current location"
      >
        <motion.div
          animate={isLocating ? { rotate: 360, scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <MapPin size={20} />
        </motion.div>
        <span className="sm:hidden font-medium">Locate Me</span>
        
        {/* Hover glow for locate button */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      </button>
    </div>
  );
};
