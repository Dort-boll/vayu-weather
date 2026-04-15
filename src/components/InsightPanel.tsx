import React from "react";
import { motion } from "motion/react";
import { Sparkles } from "lucide-react";
import { WeatherData } from "../types/weather";
import { getVayuInsight } from "../api/vayuBrain";

interface InsightPanelProps {
  data: WeatherData;
}

export const InsightPanel: React.FC<InsightPanelProps> = ({ data }) => {
  const insight = getVayuInsight(data);

  return (
    <motion.div
      key={data.current.time + data.location.name}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-3xl mx-auto p-8 md:p-10 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-3xl border border-white/20 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] text-white mb-12 relative overflow-hidden group"
    >
      {/* Animated background element */}
      <motion.div 
        animate={{ 
          rotate: 360,
          scale: [1, 1.1, 1]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"
      />

      <div className="relative z-10">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3 bg-white/10 rounded-2xl border border-white/20 shadow-inner group-hover:scale-110 transition-transform duration-500">
            <Sparkles className="text-yellow-400 animate-pulse" size={24} />
          </div>
          <div>
            <h3 className="text-xs font-black tracking-[0.4em] text-white/40 uppercase">VAYU Intelligence</h3>
            <p className="text-lg font-bold tracking-tight">AGI Atmospheric Analysis</p>
          </div>
        </div>
        
        <div className="relative">
          <div className="absolute -left-4 top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-blue-400/50 to-transparent" />
          <p className="text-xl md:text-2xl leading-relaxed text-white/90 font-medium italic pl-4">
            "{insight}"
          </p>
        </div>
        
        <div className="mt-8 flex items-center gap-4 text-[10px] font-bold text-white/20 uppercase tracking-widest">
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
            <span>Neural Engine Active</span>
          </div>
          <span className="w-1 h-1 bg-white/10 rounded-full" />
          <span>99.9% Confidence</span>
        </div>
      </div>
    </motion.div>
  );
};
