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
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-2xl mx-auto p-6 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 backdrop-blur-3xl border border-white/20 rounded-3xl shadow-2xl text-white mb-12"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-white/10 rounded-lg">
          <Sparkles className="text-yellow-300" size={20} />
        </div>
        <h3 className="text-lg font-bold tracking-tight">VAYU AGI INSIGHT</h3>
      </div>
      <p className="text-lg leading-relaxed text-white/90 italic">
        "{insight}"
      </p>
    </motion.div>
  );
};
