import React, { useState } from "react";
import { Search, MapPin } from "lucide-react";

interface SearchBarProps {
  onSearch: (city: string) => void;
  onLocate: () => void;
  isLocating: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, onLocate, isLocating }) => {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <div className="w-full max-w-md mx-auto mb-8 flex flex-col sm:flex-row gap-3">
      <form onSubmit={handleSubmit} className="relative flex-1">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search city..."
          className="w-full px-6 py-4 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all shadow-2xl"
        />
        <button
          type="submit"
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-white/70 hover:text-white transition-colors"
        >
          <Search size={20} />
        </button>
      </form>
      <button
        onClick={onLocate}
        disabled={isLocating}
        className="px-6 py-4 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl text-white hover:bg-white/20 transition-all shadow-2xl flex items-center justify-center gap-2 disabled:opacity-50"
        title="Use current location"
      >
        <MapPin size={20} className={isLocating ? "animate-pulse" : ""} />
        <span className="sm:hidden font-medium">Locate Me</span>
      </button>
    </div>
  );
};
