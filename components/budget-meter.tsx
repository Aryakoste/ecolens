"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Target, Pencil, Check } from "lucide-react";

interface BudgetMeterProps {
  weeklyKg: number;
}

const PRESETS = [20, 35, 50, 75, 100];

export function BudgetMeter({ weeklyKg }: BudgetMeterProps) {
  const [budget, setBudget] = useState(50);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("50");

  const pct = Math.min((weeklyKg / budget) * 100, 100);
  const remaining = Math.max(budget - weeklyKg, 0);
  const over = weeklyKg > budget;

  const barColor = pct < 50 ? "#4ade80" : pct < 80 ? "#facc15" : "#f87171";

  const saveEdit = () => {
    const val = parseFloat(draft);
    if (!isNaN(val) && val > 0) setBudget(val);
    setEditing(false);
  };

  return (
    <div className="glass-card p-5 border-earth-700/30">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-leaf" />
          <span className="text-sm font-medium text-earth-100">Weekly CO₂ Budget</span>
        </div>
        <button
          onClick={() => { setEditing(true); setDraft(String(budget)); }}
          className="text-earth-500 hover:text-earth-300 transition-colors"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Circular progress */}
      <div className="flex items-center gap-4 mb-4">
        <div className="relative w-20 h-20 flex-shrink-0">
          <svg className="w-20 h-20 progress-ring" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
            <motion.circle
              cx="40" cy="40" r="32"
              fill="none"
              stroke={barColor}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 32}`}
              initial={{ strokeDashoffset: 2 * Math.PI * 32 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 32 * (1 - pct / 100) }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xs font-bold text-earth-100 leading-none">
              {Math.round(pct)}%
            </span>
            <span className="text-xs text-earth-400">used</span>
          </div>
        </div>

        <div className="flex-1">
          <div className="mb-1">
            <span className="text-2xl font-bold" style={{ color: barColor }}>
              {weeklyKg.toFixed(1)}
            </span>
            <span className="text-earth-400 text-sm"> / {budget} kg</span>
          </div>
          {over ? (
            <p className="text-red-400 text-xs">
              {(weeklyKg - budget).toFixed(1)} kg over budget this week
            </p>
          ) : (
            <p className="text-earth-400 text-xs">
              {remaining.toFixed(1)} kg remaining this week
            </p>
          )}
        </div>
      </div>

      {/* Budget edit */}
      {editing ? (
        <div className="flex gap-2">
          <input
            autoFocus
            type="number"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && saveEdit()}
            className="eco-input flex-1 bg-earth-900/60 border border-earth-700/50 rounded-lg px-3 py-1.5 text-sm text-earth-100"
          />
          <button
            onClick={saveEdit}
            className="w-8 h-8 rounded-lg bg-earth-600 hover:bg-earth-500 text-white flex items-center justify-center"
          >
            <Check className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="flex gap-1.5 flex-wrap">
          {PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => setBudget(p)}
              className={`text-xs rounded-full px-2.5 py-1 transition-all border
                ${budget === p
                  ? "bg-earth-600/60 border-earth-500/50 text-earth-100"
                  : "border-earth-700/40 text-earth-500 hover:text-earth-300 hover:border-earth-600/50"
                }`}
            >
              {p} kg
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
