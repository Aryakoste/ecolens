"use client";

import { motion } from "framer-motion";
import { Leaf, TrendingDown, Zap, Globe } from "lucide-react";

interface StatsGridProps {
  userName?: string;
}

const stats = [
  {
    icon: Leaf,
    label: "Carbon Saved",
    value: "0",
    unit: "kg CO₂",
    desc: "Start analyzing to track savings",
    color: "text-leaf",
    bg: "from-leaf/10 to-earth-600/5",
    border: "border-leaf/15",
  },
  {
    icon: TrendingDown,
    label: "Analyses Today",
    value: "0",
    unit: "scans",
    desc: "Analyze activities to begin",
    color: "text-sky-400",
    bg: "from-sky-400/10 to-ocean-500/5",
    border: "border-sky-400/15",
  },
  {
    icon: Zap,
    label: "Avg Impact",
    value: "—",
    unit: "",
    desc: "Based on recent analyses",
    color: "text-yellow-400",
    bg: "from-yellow-400/10 to-orange-500/5",
    border: "border-yellow-400/15",
  },
  {
    icon: Globe,
    label: "Trees Equivalent",
    value: "0",
    unit: "trees/year",
    desc: "CO₂ absorbed equivalent",
    color: "text-emerald-400",
    bg: "from-emerald-400/10 to-earth-500/5",
    border: "border-emerald-400/15",
  },
];

const tips = [
  { emoji: "🥗", tip: "Switching to a plant-based diet saves up to 1.5 tonnes CO₂/year" },
  { emoji: "🚲", tip: "Cycling instead of driving 10km/day saves ~580 kg CO₂/year" },
  { emoji: "💡", tip: "LED bulbs use 75% less energy than incandescent lights" },
  { emoji: "✈️", tip: "One transatlantic flight emits ~1.5 tonnes CO₂ per passenger" },
  { emoji: "🛍️", tip: "Buying secondhand clothes saves ~11 kg CO₂ per item on average" },
];

export function StatsGrid({ userName }: StatsGridProps) {
  const greeting = userName ? `Welcome back, ${userName.split(" ")[0]}!` : "Welcome!";

  return (
    <div className="space-y-6">
      {/* Greeting banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-5 bg-gradient-to-r from-earth-800/60 to-ocean-900/40 border-earth-700/30 flex items-center gap-4"
      >
        <div className="text-4xl">🌍</div>
        <div>
          <h2 className="text-lg font-semibold text-earth-50">{greeting}</h2>
          <p className="text-earth-300 text-sm">
            Your personal AI carbon footprint analyzer is ready. Start by analyzing any
            activity below.
          </p>
        </div>
      </motion.div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`glass-card p-4 bg-gradient-to-br ${s.bg} border ${s.border}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon className={`w-4 h-4 ${s.color}`} />
                <span className="text-xs text-earth-400 font-medium">{s.label}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className={`text-2xl font-bold ${s.color}`}>{s.value}</span>
                {s.unit && <span className="text-xs text-earth-400">{s.unit}</span>}
              </div>
              <p className="text-xs text-earth-500 mt-1">{s.desc}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Daily eco tip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-4 border-earth-700/30"
      >
        <p className="text-xs text-earth-400 font-medium mb-3 uppercase tracking-wider">
          Did you know?
        </p>
        <div className="space-y-2.5">
          {tips.slice(0, 3).map((t, i) => (
            <div key={i} className="flex gap-3 items-start">
              <span className="text-base flex-shrink-0">{t.emoji}</span>
              <p className="text-sm text-earth-300 leading-relaxed">{t.tip}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
